import type { Session } from "@remix-run/node";
import {
  AxiosUtilsResponse,
  CreateDischargeDetailsBody,
  DischargeDetailGraphQL,
  GenerateSelectedDischargesPDFBody,
  NewDischargeBody,
  PDFResult,
  PurchaseOrderGraphQL,
  UpdateDischargeBody,
} from "@zauru-sdk/types";
import { getGraphQLAPIHeaders, getVariablesByName } from "../common.js";
import { arrayToObject, handlePossibleAxiosErrors } from "@zauru-sdk/common";
import {
  getDischargeByIdStringQuery,
  getDischargeDetailsByPurchaseOrderIdsStringQuery,
  getDischargeMethodsStringQuery,
  getDischargesByReferenceStringQuery,
  getDischargesByReceiptsQuery,
} from "@zauru-sdk/graphql";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import { httpZauru } from "./httpZauru.js";

/**
 *
 * @param headers
 * @returns
 */
export const createDischarge = async (
  session: Session,
  headers: any,
  body: NewDischargeBody
): Promise<AxiosUtilsResponse<{ id: number }>> => {
  return handlePossibleAxiosErrors(async () => {
    const { id_check_discharge_method } = await getVariablesByName(
      headers,
      session,
      ["id_check_discharge_method"]
    );

    body.discharge.discharge_method_id = id_check_discharge_method;

    const response = await httpZauru.post<{ id: number }>(
      `/purchases/discharges.json`,
      body,
      {
        headers,
      }
    );

    return response.data;
  });
};

/**
 * POST /purchases/discharges.json
 * Generic Baculo create. Does not overwrite discharge_method_id from webapp vars.
 */
export const createDischargeFromDetails = async (
  headers: any,
  body: CreateDischargeDetailsBody,
): Promise<AxiosUtilsResponse<{ id: number }>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.post<{ id: number }>(
      `/purchases/discharges.json`,
      {
        discharge: {
          payee_id: body.payee_id,
          date: body.date,
          discharge_method_id: body.discharge_method_id,
          reference: body.reference,
          receipt: body.receipt,
          memo: body.memo,
          discharge_details_attributes: arrayToObject(
            body.details.map((detail) => ({
              purchase_order_id: detail.purchase_order_id,
              amount: detail.amount.toFixed(2),
            })),
          ),
        },
      },
      { headers },
    );
    return response.data;
  });
};

/**
 * DELETE /purchases/discharges/:id.json — voids the discharge and restores PO dues.
 */
export const deleteDischarge = async (
  headers: any,
  id: number | string,
): Promise<AxiosUtilsResponse<boolean>> => {
  return handlePossibleAxiosErrors(async () => {
    await httpZauru.delete(`/purchases/discharges/${id}.json`, { headers });
    return true;
  });
};

type DischargeById = {
  id: number;
  receipt?: string | null;
  reference?: string | null;
  memo?: string | null;
};

const fetchDischargeById = async (
  graphqlHeaders: Record<string, string>,
  id: number | string,
): Promise<DischargeById> => {
  const response = await httpGraphQLAPI.post<{
    data?: { discharges?: DischargeById[] };
    errors?: { message: string }[];
  }>(
    "",
    { query: getDischargeByIdStringQuery(id) },
    { headers: graphqlHeaders },
  );
  if (response.data?.errors?.length) {
    throw new Error(
      response.data.errors.map((error) => error.message).join(";"),
    );
  }
  const discharge = response.data?.data?.discharges?.[0];
  if (!discharge) {
    throw new Error("No se encontró ningún desembolso con este id: " + id);
  }
  return discharge;
};

/**
 * getDischarge
 * GraphQL `discharges` by id (receipt, reference, memo).
 * @param session
 * @param id
 */
export async function getDischarge(
  session: Session,
  id: number | string,
): Promise<AxiosUtilsResponse<DischargeById>> {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);
    return fetchDischargeById(headers, id);
  });
}

/**
 * Igual que `getDischarge`, con headers GraphQL de la entidad
 * seleccionada (ver `withSelectedEntity`).
 */
export const getDischargeWithGraphQLHeaders = (
  graphqlHeaders: Record<string, string>,
  id: number | string,
): Promise<AxiosUtilsResponse<DischargeById>> => {
  return handlePossibleAxiosErrors(async () =>
    fetchDischargeById(graphqlHeaders, id),
  );
};

/**
 * PUT /purchases/discharges/:id.json
 * Shallow update: receipt, reference, memo. Does not touch details or amounts.
 */
export const updateDischarge = async (
  headers: any,
  id: number | string,
  body: UpdateDischargeBody,
): Promise<AxiosUtilsResponse<boolean>> => {
  return handlePossibleAxiosErrors(async () => {
    await httpZauru.put(
      `/purchases/discharges/${id}.json`,
      { discharge: body },
      { headers },
    );
    return true;
  });
};

/**
 * POST /purchases/discharges/gen_print_selected.json
 * Mass-print the given discharge ids, preserving order.
 */
export const generateDischargesPDFByIds = async (
  headers: any,
  session: Session,
  body: GenerateSelectedDischargesPDFBody
): Promise<AxiosUtilsResponse<{ status: number; zid: number }>> => {
  return handlePossibleAxiosErrors(async () => {
    let printTemplate = body.print_template;
    if (printTemplate == null || printTemplate === "") {
      const { discharge_template_id } = await getVariablesByName(
        headers,
        session,
        ["discharge_template_id"]
      );
      printTemplate = discharge_template_id;
    }
    const ids = [
      ...new Set(
        (body.ids ?? [])
          .map((id) => Number(id))
          .filter((id) => Number.isFinite(id) && id > 0)
      ),
    ];
    const response = await httpZauru.post<{ status: number; zid: number }>(
      "/purchases/discharges/gen_print_selected.json",
      { ids, print_template: printTemplate },
      { headers }
    );
    return response.data;
  });
};

/**
 * getDischargePDFResult
 * @param headers
 * @param zid
 * @returns
 */
export const getDischargePDFResult = async (
  headers: any,
  zid: number | string
): Promise<AxiosUtilsResponse<PDFResult>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.get<PDFResult>(
      "purchases/discharges/check_print_all",
      {
        headers,
        params: { zid },
      }
    );
    return response.data;
  });
};

const dischargeDetailsFromRestPurchaseOrder = (
  purchaseOrder: PurchaseOrderGraphQL,
): DischargeDetailGraphQL[] =>
  (purchaseOrder.discharge_details ?? []).map((detail) => ({
    id: Number(detail.id),
    amount: Number(detail.amount ?? 0),
    exchange_amount: detail.exchange_amount ?? null,
    purchase_order_id: Number(
      detail.purchase_order_id ?? purchaseOrder.id,
    ),
    discharge_id: Number(detail.discharge_id ?? detail.discharge?.id ?? 0),
    discharge: detail.discharge,
  }));

export const getDischargeDetailsByPurchaseOrderIds = (
  session: Session,
  restHeaders: Record<string, string>,
  purchaseOrderIds: Array<number | string>,
): Promise<AxiosUtilsResponse<DischargeDetailGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const ids = [
      ...new Set(
        purchaseOrderIds
          .map((id) => Number(id))
          .filter((id) => Number.isFinite(id) && id > 0),
      ),
    ];
    if (ids.length === 0) {
      return [];
    }

    try {
      const graphqlHeaders = await getGraphQLAPIHeaders(session);
      const collected: DischargeDetailGraphQL[] = [];
      const chunkSize = 200;
      for (let index = 0; index < ids.length; index += chunkSize) {
        const chunk = ids.slice(index, index + chunkSize);
        const response = await httpGraphQLAPI.post<{
          data?: { discharge_details?: DischargeDetailGraphQL[] };
          errors?: { message: string }[];
        }>(
          "",
          {
            query: getDischargeDetailsByPurchaseOrderIdsStringQuery(chunk),
          },
          { headers: graphqlHeaders },
        );
        if (response.data?.errors?.length) {
          throw new Error(
            response.data.errors.map((error) => error.message).join(";"),
          );
        }
        collected.push(...(response.data?.data?.discharge_details ?? []));
      }
      return collected;
    } catch {
      const collected: DischargeDetailGraphQL[] = [];
      for (const id of ids) {
        const response = await httpZauru.get<PurchaseOrderGraphQL>(
          `/purchases/purchase_orders/${id}.json`,
          { headers: restHeaders },
        );
        collected.push(
          ...dischargeDetailsFromRestPurchaseOrder(response.data),
        );
      }
      return collected;
    }
  });
};

/**
 * Métodos de egreso activos de la entidad seleccionada.
 * @param graphqlHeaders headers GraphQL de la entidad (ver `withSelectedEntity`).
 */
export const getDischargeMethodsWithGraphQLHeaders = (
  graphqlHeaders: Record<string, string>
): Promise<
  AxiosUtilsResponse<{ id: number; name: string; account_id: number; active: boolean }[]>
> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpGraphQLAPI.post<{
      data?: {
        discharge_methods?: {
          id: number;
          name: string;
          account_id: number;
          active: boolean;
        }[];
      };
      errors?: { message: string }[];
    }>("", { query: getDischargeMethodsStringQuery }, { headers: graphqlHeaders });

    if (response.data?.errors?.length) {
      throw new Error(
        response.data.errors.map((error) => error.message).join(";")
      );
    }
    return response.data?.data?.discharge_methods ?? [];
  });
};

/**
 * Primer descargo no anulado con esa referencia; sirve para no duplicarlo.
 * @param graphqlHeaders headers GraphQL de la entidad destino.
 */
export const getDischargeByReferenceWithGraphQLHeaders = (
  graphqlHeaders: Record<string, string>,
  reference: string
): Promise<AxiosUtilsResponse<{ id: number; reference: string; amount: number } | null>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpGraphQLAPI.post<{
      data?: { discharges?: { id: number; reference: string; amount: number }[] };
      errors?: { message: string }[];
    }>(
      "",
      { query: getDischargesByReferenceStringQuery(reference) },
      { headers: graphqlHeaders }
    );

    if (response.data?.errors?.length) {
      throw new Error(
        response.data.errors.map((error) => error.message).join(";")
      );
    }
    return response.data?.data?.discharges?.[0] ?? null;
  });
};


/** Non-void discharges with the requested cheque receipts in the selected entity. */
export const getDischargesByReceiptsWithGraphQLHeaders = (
  graphqlHeaders: Record<string, string>,
  receipts: readonly string[],
): Promise<AxiosUtilsResponse<{ id: number; receipt: string; reference: string | null }[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const uniqueReceipts = [...new Set(receipts.map((receipt) => receipt.trim()).filter(Boolean))];
    const discharges: { id: number; receipt: string; reference: string | null }[] = [];
    for (let index = 0; index < uniqueReceipts.length; index += 200) {
      const response = await httpGraphQLAPI.post<{
        data?: { discharges?: typeof discharges };
        errors?: { message: string }[];
      }>("", {
        query: getDischargesByReceiptsQuery,
        variables: { receipts: uniqueReceipts.slice(index, index + 200) },
      }, { headers: graphqlHeaders });
      if (response.data.errors?.length || !response.data.data?.discharges) {
        throw new Error(response.data.errors?.map((error) => error.message).join("; ") ||
          "No se pudo consultar los folios de egreso");
      }
      discharges.push(...response.data.data.discharges);
    }
    return discharges;
  });
};
