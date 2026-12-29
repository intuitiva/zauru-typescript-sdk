import type { Session } from "@remix-run/node";
import { AxiosUtilsResponse, PurchaseOrderGraphQL, ReceptionDetailsGraphQL, ReceptionGraphQL } from "@zauru-sdk/types";
/**
 * createNewReception
 * @param headers
 * @param body
 * @param purchase_order_id
 * @returns
 */
export type CreateNewPurchaseOrderReceptionType = Omit<Partial<ReceptionGraphQL>, "reception_details"> & {
    reception_details?: Partial<ReceptionDetailsGraphQL>[];
};
export declare function createNewReception(headers: any, body: CreateNewPurchaseOrderReceptionType, purchase_order_id: number | string): Promise<AxiosUtilsResponse<any>>;
/**
 * deleteReception
 * @param headers
 * @param id
 * @returns
 */
export declare function deleteReception(headers: any, receptionId: string | number, poId: string | number): Promise<AxiosUtilsResponse<boolean>>;
/**
 *
 * @param headers
 * @param poId
 * @returns
 */
export declare function createNewLabPurchaseOrderReception(headers: any, session: Session, body: Partial<PurchaseOrderGraphQL>): Promise<AxiosUtilsResponse<boolean>>;
export type ReceptionProcessingStatus = Pick<ReceptionGraphQL, "id" | "received" | "async_message">;
/**
 * Zauru crea lotes, envío y asiento de una recepción en segundo plano: que la
 * recepción exista no implica que haya terminado. `received` indica que terminó
 * y `async_message` trae la fase en curso o el error.
 */
export declare function getReceptionsProcessingByPurchaseOrder(session: Session, purchase_order_id: number): Promise<AxiosUtilsResponse<ReceptionProcessingStatus[]>>;
/**
 * Pide a Zauru reintentar el procesamiento de una recepción que quedó con error.
 * Es un GET que ejecuta una acción; Zauru la encola y responde de inmediato.
 */
export declare function retryReceptionObjectCreation(headers: any, receptionId: string | number): Promise<AxiosUtilsResponse<boolean>>;
