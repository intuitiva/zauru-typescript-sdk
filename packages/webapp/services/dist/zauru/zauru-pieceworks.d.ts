import { AxiosUtilsResponse, CreatePieceworkBody, PieceworkZauru, UpdatePieceworkBody } from "@zauru-sdk/types";
/**
 * GET /payroll/unpaid_pieceworks.json — destajos sin pagar, opcionalmente de una agencia.
 */
export declare function getUnpaidPieceworks(headers: any, filters?: {
    agency?: number | string;
}): Promise<AxiosUtilsResponse<PieceworkZauru[]>>;
/**
 * GET /payroll/unpaid_pieceworks/:id.json — destajo con sus `piecework_details`.
 */
export declare function getPiecework(headers: any, id: number | string): Promise<AxiosUtilsResponse<PieceworkZauru>>;
/**
 * POST /payroll/unpaid_pieceworks.json
 */
export declare function createPiecework(headers: any, body: CreatePieceworkBody): Promise<AxiosUtilsResponse<PieceworkZauru>>;
/**
 * PATCH /payroll/unpaid_pieceworks/:id.json
 */
export declare function updatePiecework(headers: any, id: number | string, body: UpdatePieceworkBody): Promise<AxiosUtilsResponse<PieceworkZauru>>;
/**
 * DELETE /payroll/unpaid_pieceworks/:id.json — un 404 cuenta como éxito (ya no existe).
 */
export declare function deletePiecework(headers: any, id: number | string): Promise<AxiosUtilsResponse<boolean>>;
