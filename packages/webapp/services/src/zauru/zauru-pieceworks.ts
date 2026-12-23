import { isAxiosError } from "axios";
import { arrayToObject, handlePossibleAxiosErrors } from "@zauru-sdk/common";
import {
  AxiosUtilsResponse,
  CreatePieceworkBody,
  PieceworkZauru,
  UpdatePieceworkBody,
} from "@zauru-sdk/types";
import { httpZauru } from "./httpZauru.js";

function toPieceworkPayload(body: CreatePieceworkBody | UpdatePieceworkBody) {
  const { piecework_details, ...piecework } = body;
  return {
    piecework: {
      ...piecework,
      ...(piecework_details
        ? {
            piecework_details_attributes: arrayToObject(piecework_details),
          }
        : {}),
    },
  };
}

/**
 * GET /payroll/unpaid_pieceworks.json — destajos sin pagar, opcionalmente de una agencia.
 */
export async function getUnpaidPieceworks(
  headers: any,
  filters: { agency?: number | string } = {},
): Promise<AxiosUtilsResponse<PieceworkZauru[]>> {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.get<{ pieceworks: PieceworkZauru[] }>(
      `/payroll/unpaid_pieceworks.json`,
      { headers, params: filters },
    );
    return response.data.pieceworks;
  });
}

/**
 * GET /payroll/unpaid_pieceworks/:id.json — destajo con sus `piecework_details`.
 */
export async function getPiecework(
  headers: any,
  id: number | string,
): Promise<AxiosUtilsResponse<PieceworkZauru>> {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.get<PieceworkZauru>(
      `/payroll/unpaid_pieceworks/${id}.json`,
      { headers },
    );
    return response.data;
  });
}

/**
 * POST /payroll/unpaid_pieceworks.json
 */
export async function createPiecework(
  headers: any,
  body: CreatePieceworkBody,
): Promise<AxiosUtilsResponse<PieceworkZauru>> {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.post<PieceworkZauru>(
      `/payroll/unpaid_pieceworks.json`,
      toPieceworkPayload(body),
      { headers },
    );
    return response.data;
  });
}

/**
 * PATCH /payroll/unpaid_pieceworks/:id.json
 */
export async function updatePiecework(
  headers: any,
  id: number | string,
  body: UpdatePieceworkBody,
): Promise<AxiosUtilsResponse<PieceworkZauru>> {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.patch<PieceworkZauru>(
      `/payroll/unpaid_pieceworks/${id}.json`,
      toPieceworkPayload(body),
      { headers },
    );
    return response.data;
  });
}

/**
 * DELETE /payroll/unpaid_pieceworks/:id.json — un 404 cuenta como éxito (ya no existe).
 */
export async function deletePiecework(
  headers: any,
  id: number | string,
): Promise<AxiosUtilsResponse<boolean>> {
  return handlePossibleAxiosErrors(async () => {
    try {
      await httpZauru.delete(`/payroll/unpaid_pieceworks/${id}.json`, {
        headers,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const notFound =
        (isAxiosError(error) && error.response?.status === 404) ||
        /\bHTTP 404\b/.test(message);
      if (!notFound) throw error;
    }
    return true;
  });
}
