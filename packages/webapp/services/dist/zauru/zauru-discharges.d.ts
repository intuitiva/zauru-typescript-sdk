import type { Session } from "@remix-run/node";
import { AxiosUtilsResponse, CreateDischargeDetailsBody, DischargeDetailGraphQL, GenerateSelectedDischargesPDFBody, NewDischargeBody, PDFResult, UpdateDischargeBody } from "@zauru-sdk/types";
/**
 *
 * @param headers
 * @returns
 */
export declare const createDischarge: (session: Session, headers: any, body: NewDischargeBody) => Promise<AxiosUtilsResponse<{
    id: number;
}>>;
/**
 * POST /purchases/discharges.json
 * Generic Baculo create. Does not overwrite discharge_method_id from webapp vars.
 */
export declare const createDischargeFromDetails: (headers: any, body: CreateDischargeDetailsBody) => Promise<AxiosUtilsResponse<{
    id: number;
}>>;
/**
 * DELETE /purchases/discharges/:id.json — voids the discharge and restores PO dues.
 */
export declare const deleteDischarge: (headers: any, id: number | string) => Promise<AxiosUtilsResponse<boolean>>;
type DischargeById = {
    id: number;
    receipt?: string | null;
    reference?: string | null;
    memo?: string | null;
};
/**
 * getDischarge
 * GraphQL `discharges` by id (receipt, reference, memo).
 * @param session
 * @param id
 */
export declare function getDischarge(session: Session, id: number | string): Promise<AxiosUtilsResponse<DischargeById>>;
/**
 * Igual que `getDischarge`, con headers GraphQL de la entidad
 * seleccionada (ver `withSelectedEntity`).
 */
export declare const getDischargeWithGraphQLHeaders: (graphqlHeaders: Record<string, string>, id: number | string) => Promise<AxiosUtilsResponse<DischargeById>>;
/**
 * PUT /purchases/discharges/:id.json
 * Shallow update: receipt, reference, memo. Does not touch details or amounts.
 */
export declare const updateDischarge: (headers: any, id: number | string, body: UpdateDischargeBody) => Promise<AxiosUtilsResponse<boolean>>;
/**
 * POST /purchases/discharges/gen_print_selected.json
 * Mass-print the given discharge ids, preserving order.
 */
export declare const generateDischargesPDFByIds: (headers: any, session: Session, body: GenerateSelectedDischargesPDFBody) => Promise<AxiosUtilsResponse<{
    status: number;
    zid: number;
}>>;
/**
 * getDischargePDFResult
 * @param headers
 * @param zid
 * @returns
 */
export declare const getDischargePDFResult: (headers: any, zid: number | string) => Promise<AxiosUtilsResponse<PDFResult>>;
export declare const getDischargeDetailsByPurchaseOrderIds: (session: Session, restHeaders: Record<string, string>, purchaseOrderIds: Array<number | string>) => Promise<AxiosUtilsResponse<DischargeDetailGraphQL[]>>;
/**
 * Métodos de egreso activos de la entidad seleccionada.
 * @param graphqlHeaders headers GraphQL de la entidad (ver `withSelectedEntity`).
 */
export declare const getDischargeMethodsWithGraphQLHeaders: (graphqlHeaders: Record<string, string>) => Promise<AxiosUtilsResponse<{
    id: number;
    name: string;
    account_id: number;
    active: boolean;
}[]>>;
/**
 * Primer descargo no anulado con esa referencia; sirve para no duplicarlo.
 * @param graphqlHeaders headers GraphQL de la entidad destino.
 */
export declare const getDischargeByReferenceWithGraphQLHeaders: (graphqlHeaders: Record<string, string>, reference: string) => Promise<AxiosUtilsResponse<{
    id: number;
    reference: string;
    amount: number;
} | null>>;
/** Non-void discharges with the requested cheque receipts in the selected entity. */
export declare const getDischargesByReceiptsWithGraphQLHeaders: (graphqlHeaders: Record<string, string>, receipts: readonly string[]) => Promise<AxiosUtilsResponse<{
    id: number;
    receipt: string;
    reference: string | null;
}[]>>;
export {};
