import type { Session } from "@remix-run/node";
import { isAxiosError } from "axios";
import { formatDateToUTC, handlePossibleAxiosErrors } from "@zauru-sdk/common";
import {
  AxiosUtilsResponse,
  ConsolidateAccountingStateGraphQL,
  ConsolidateGraphQL,
  GeneratePDFBody,
  NewConsolidatedBody,
  PDFResult,
} from "@zauru-sdk/types";
import { httpZauru } from "./httpZauru.js";
import { getGraphQLAPIHeaders, getVariablesByName } from "../common.js";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import {
  getConsolidateAccountingStatesStringQuery,
  getConsolidatesBetweenDatesStringQuery,
  getEntriesByReceptionIdsStringQuery,
} from "@zauru-sdk/graphql";

/**
 *
 * @param headers
 * @returns
 */
export const createConsolidated = async (
  headers: any,
  body: NewConsolidatedBody
): Promise<AxiosUtilsResponse<{ id: number }>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.post<{ id: number }>(
      `/purchases/consolidates/create_for_special_invoice.json`,
      body,
      {
        headers,
      }
    );

    return response.data;
  });
};

/**
 * DELETE /purchases/consolidates/:id.json — unlinks POs and deletes the consolidate.
 * A 404 is treated as success (already gone).
 */
function isNotFoundError(error: unknown): boolean {
  if (isAxiosError(error) && error.response?.status === 404) return true;
  const message = error instanceof Error ? error.message : String(error);
  return /\bHTTP 404\b/.test(message);
}

export const deleteConsolidated = async (
  headers: any,
  id: number | string,
): Promise<AxiosUtilsResponse<boolean>> => {
  return handlePossibleAxiosErrors(async () => {
    try {
      await httpZauru.delete(`/purchases/consolidates/${id}.json`, { headers });
    } catch (error) {
      if (isNotFoundError(error)) {
        return true;
      }
      throw error;
    }
    return true;
  });
};

/**
 * generateConsolidatePDF
 * @param headers
 * @param body
 */
export const generateConsolidatePDF = async (
  headers: any,
  session: Session,
  body: GeneratePDFBody
): Promise<AxiosUtilsResponse<{ status: number; zid: number }>> => {
  return handlePossibleAxiosErrors(async () => {
    const { consolidated_template_id } = await getVariablesByName(
      headers,
      session,
      ["consolidated_template_id"]
    );
    body.print_template = consolidated_template_id;
    const response = await httpZauru.post<{ status: number; zid: number }>(
      "/purchases/consolidates/gen_print_all.json",
      body,
      { headers }
    );

    return response.data;
  });
};

/**
 * getConsolidatedPDFResult
 * @param headers
 * @param zid
 * @returns
 */
export const getConsolidatedPDFResult = async (
  headers: any,
  zid: number | string
): Promise<AxiosUtilsResponse<PDFResult>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.get<PDFResult>(
      "purchases/consolidates/check_print_all",
      {
        headers,
        params: { zid },
      }
    );
    return response.data;
  });
};

/**
 *
 * @param session
 * @param dates
 * @returns
 */
export const getConsolidatesBetweenDates = async (
  session: Session,
  dates: {
    startDate: string;
    endDate: string;
  }
): Promise<AxiosUtilsResponse<ConsolidateGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);
    const response = await httpGraphQLAPI.post<{
      data: { consolidates: ConsolidateGraphQL[] };
      errors?: {
        message: string;
        extensions: { path: string; code: string };
      }[];
    }>(
      "",
      {
        query: getConsolidatesBetweenDatesStringQuery(
          formatDateToUTC(dates.startDate),
          formatDateToUTC(dates.endDate)
        ),
      },
      { headers }
    );

    if (response.data.errors) {
      throw new Error(response.data.errors.map((x) => x.message).join(";"));
    }

    if (!response?.data?.data.consolidates) {
      return [];
    }

    return response.data?.data.consolidates;
  });
};

type AccountingStateRow = {
  id: number;
  name: string;
  created_at: string;
  electronic_tax_document: string | null;
  entry_consolidates: { entry_id: number }[];
  purchase_orders: {
    id: number;
    total: number;
    receptions: { id: number }[];
  }[];
};

/**
 * Estado contable de consolidados: si tienen partida y qué partidas de
 * recepción siguen vivas. Sirve para detectar los que quedaron a medias.
 */
export const getConsolidateAccountingStates = async (
  session: Session,
  consolidateIds: Array<number | string>,
): Promise<AxiosUtilsResponse<ConsolidateAccountingStateGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);
    const query = async <T>(text: string): Promise<T> => {
      const response = await httpGraphQLAPI.post<{
        data?: T;
        errors?: { message: string }[];
      }>("", { query: text }, { headers });
      if (response.data.errors?.length || !response.data.data) {
        throw new Error(
          response.data.errors?.map((x) => x.message).join(";") ||
            "GraphQL sin datos",
        );
      }
      return response.data.data;
    };

    const { consolidates } = await query<{
      consolidates: AccountingStateRow[];
    }>(getConsolidateAccountingStatesStringQuery(consolidateIds));
    const receptionIds = consolidates.flatMap((row) =>
      row.purchase_orders.flatMap((po) => po.receptions.map((r) => r.id)),
    );
    const entries = receptionIds.length
      ? (
          await query<{
            entries: {
              id: number;
              zid: number;
              amount: number;
              reception_id: number;
            }[];
          }>(getEntriesByReceptionIdsStringQuery(receptionIds))
        ).entries
      : [];

    return consolidates.map((row) => {
      const ownReceptions = new Set(
        row.purchase_orders.flatMap((po) => po.receptions.map((r) => r.id)),
      );
      return {
        id: row.id,
        name: row.name,
        created_at: row.created_at,
        electronic_tax_document: row.electronic_tax_document,
        entry_id: row.entry_consolidates[0]?.entry_id ?? null,
        purchase_order_ids: row.purchase_orders.map((po) => po.id),
        total: row.purchase_orders.reduce(
          (sum, po) => sum + Number(po.total ?? 0),
          0,
        ),
        reception_entries: entries
          .filter((entry) => ownReceptions.has(entry.reception_id))
          .map(({ id, zid, amount }) => ({ id, zid, amount })),
      };
    });
  });
};
