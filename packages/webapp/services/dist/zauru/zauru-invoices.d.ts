import type { Session } from "@remix-run/node";
import { AxiosUtilsResponse, InvoiceGraphQL } from "@zauru-sdk/types";
import { type GetInvoicesOptions } from "@zauru-sdk/graphql";
export type { GetInvoicesOptions };
/**
 * getInvoices
 * Paginated GraphQL read. Pass `lastId` from the previous page's last `id`.
 */
export declare function getInvoices(session: Session, filters?: GetInvoicesOptions): Promise<AxiosUtilsResponse<InvoiceGraphQL[]>>;
/**
 * getInvoicesByAgencyId
 */
export declare function getInvoicesByAgencyId(session: Session, id: string | null, filters: {
    tag_id?: string;
    invoice_id?: string;
}): Promise<AxiosUtilsResponse<InvoiceGraphQL[]>>;
/**
 * createInvoice
 * @param headers
 * @param body
 * @returns
 */
export declare function createInvoice(headers: any, body: Partial<InvoiceGraphQL>, sujetaAImpuestos?: boolean): Promise<AxiosUtilsResponse<InvoiceGraphQL>>;
/**
 * updateInvoice
 * PUT /sales/unpaid_invoices/:id.json — includes invoice_image and order_pdf.
 */
export declare function updateInvoice(headers: any, body: Partial<InvoiceGraphQL> & {
    id: number | string;
}): Promise<AxiosUtilsResponse<InvoiceGraphQL>>;
/**
 * shallowUpdateInvoice
 * PATCH /sales/unpaid_invoices/:id/shallow_update.json
 */
export declare function shallowUpdateInvoice(headers: any, body: Partial<InvoiceGraphQL> & {
    id: number | string;
}): Promise<AxiosUtilsResponse<InvoiceGraphQL>>;
/**
 * createInvoiceOrder
 * @param headers
 * @param body
 * @returns
 */
export declare function createInvoiceOrder(headers: any, body: Partial<InvoiceGraphQL>, esFactura?: boolean): Promise<AxiosUtilsResponse<InvoiceGraphQL>>;
/**
 * updateInvoiceOrder
 * @param headers
 * @param body
 * @returns
 */
export declare function updateInvoiceOrder(headers: any, body: Partial<InvoiceGraphQL>): Promise<AxiosUtilsResponse<InvoiceGraphQL>>;
/**
 * deleteInvoice
 * @param headers
 * @param body
 */
export declare function deleteInvoiceOrder(headers: any, id: string | number): Promise<AxiosUtilsResponse<boolean>>;
/**
 * REGISTROS DE POS
 */
/**
 * createInvoicePOS
 * @param headers
 * @param body
 * @returns
 */
export declare function createInvoicePOS(headers: any, body: Partial<InvoiceGraphQL>, sujetaAImpuestos?: boolean): Promise<AxiosUtilsResponse<InvoiceGraphQL>>;
/**
 * deleteInvoicePOS
 * @param headers
 * @param body
 */
export declare function deleteInvoicePOS(headers: any, id: string | number): Promise<AxiosUtilsResponse<boolean>>;
