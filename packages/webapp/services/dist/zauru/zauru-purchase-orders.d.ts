import type { Session } from "@remix-run/node";
import { AxiosUtilsResponse, BasketSchema, DataTablesFilterBody, GeneratedPurchaseOrdersPDFResult, GenerateSelectedPurchaseOrdersPDFBody, HTMLPurchasesListSchema, NewPurchaseOrderResponse, PDFResult, PurchaseOrderDetailsGraphQL, PurchaseOrderGraphQL, PurchasesListResponseSchema, TaggingPurchaseOrderGraphQL, UpdatePurchaseOrderBody } from "@zauru-sdk/types";
/**
 * markAsReceivePurchaseOrder
 * Esta función sólo se utiliza cuando se van a marcar como recibida toda la órden de compra, se recibe todo lo que se envío
 * si se quiere recibir parcialmente, utilizar el endpoint de /receptions
 * @param headers
 * @param body
 * @returns
 */
export declare const markAsReceivePurchaseOrder: (headers: any, body: Partial<PurchaseOrderGraphQL> & {
    fechaVencimiento?: string;
}) => Promise<AxiosUtilsResponse<boolean>>;
/**
 * createNewPurchaseOrder
 * @param headers
 * @param body
 * @returns
 */
export type CreateNewPurchaseOrderType = Partial<Omit<PurchaseOrderGraphQL, "tagging_purchase_orders" | "purchase_order_details">> & {
    purchase_order_details?: Partial<PurchaseOrderDetailsGraphQL>[];
    tagging_purchase_orders?: Partial<TaggingPurchaseOrderGraphQL>[];
    force_preauthorized?: boolean;
};
export declare const createNewPurchaseOrder: (headers: any, body: CreateNewPurchaseOrderType) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL>>;
export declare const getPurchaseOrdersByReference: (graphqlHeaders: Record<string, string>, reference: string) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>>;
export declare const getPurchaseOrdersByIds: (session: Session, purchaseOrderIds: Array<number | string>) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>>;
/**
 * Igual que `getPurchaseOrdersByIds`, con headers GraphQL de la entidad
 * seleccionada (ver `withSelectedEntity`).
 */
export declare const getPurchaseOrdersByIdsWithGraphQLHeaders: (graphqlHeaders: Record<string, string>, purchaseOrderIds: Array<number | string>) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>>;
/**
 *
 * @param headers
 * @param body
 * @returns
 */
export declare const createNewAuthorizedPurchaseOrder: (headers: any, body: CreateNewPurchaseOrderType, withReceive?: boolean) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL>>;
/**
 * authorizePurchaseOrder
 * @param headers
 * @param id
 * @returns
 */
export declare const authorizePurchaseOrder: (headers: any, id: number | string) => Promise<AxiosUtilsResponse<boolean>>;
/**
 * receiveLotPurchaseOrder
 * @param headers
 * @param body
 * @returns
 */
export declare const receiveLotPurchaseOrder: (headers: any, body: PurchaseOrderGraphQL & {
    fechaVencimiento: string;
}) => Promise<AxiosUtilsResponse<boolean>>;
/**
 * receivePurchaseOrder
 *
 * Marca una OC como recibida por completo. Crea la recepción en
 * `POST /purchases/purchase_orders/:id/receptions.json`.
 *
 * Baculo asigna `entity_id` desde `current_user.selected_entity_id` cuando
 * no viene en el body (commit 1b16d59a0).
 *
 * @param headers
 * @param body OC creada; debe traer `id`, `agency_id` y sus detalles.
 */
export declare const receivePurchaseOrder: (headers: any, body: PurchaseOrderGraphQL) => Promise<AxiosUtilsResponse<boolean>>;
/**
 *
 * @param headers
 * @returns
 */
export declare const getNewPurchaseOrderInfo: (headers: any) => Promise<AxiosUtilsResponse<NewPurchaseOrderResponse>>;
/**
 * getPurchasesListDataTables Function for get all zauru orden-compras
 * @param headers
 * @returns
 */
export declare const getPurchasesListDataTables: (headers: any, body: DataTablesFilterBody) => Promise<AxiosUtilsResponse<PurchasesListResponseSchema<HTMLPurchasesListSchema>>>;
/**
 * getPurchasesList Function for get all zauru orden-compras
 * @param headers
 * @param params
 * @returns
 */
export declare const getPurchasesList: (headers: any, session: Session, params?: {
    fechaInicio?: string;
    fechaFin?: string;
    item?: string | number;
    payeeCategory?: string | number;
    agency_id?: string | number;
}, config?: {
    fromProduction?: boolean;
}) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>>;
/**
 * getPurchase Function for get an especific purchase order
 * @param headers
 * @returns
 */
export declare const getPurchase: (headers: any, purchase_order_id: number | string) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL & {
    baskets_memo: BasketSchema[];
    baskets_memo_quantity: number;
}>>;
/**
 * enablePurchase Enable a purchase order
 * @param headers
 * @param purchase_order_id
 * @param reception_id
 * @returns
 */
export declare const enablePurchase: (headers: any, purchase_order_id: number, reception_id: number) => Promise<AxiosUtilsResponse<any>>;
/**
 * updatePurchaseOrder
 * @param headers
 * @param body
 * @param purchase_order_id
 * @returns
 */
export declare const updatePurchaseOrder: (headers: any, body: UpdatePurchaseOrderBody, purchase_order_id: number) => Promise<AxiosUtilsResponse<any>>;
/**
 * updatePurchaseOrder
 * @param headers
 * @param body
 * @param purchase_order_id
 * @returns
 */
export declare const updateReceivedPurchaseOrder: (headers: any, body: UpdatePurchaseOrderBody, purchase_order_id: number) => Promise<AxiosUtilsResponse<any>>;
/**
 * shallowUpdatePurchaseOrder
 * @param headers
 * @param body
 * @returns
 */
export declare const shallowUpdatePurchaseOrder: (headers: any, body: Partial<PurchaseOrderGraphQL>) => Promise<AxiosUtilsResponse<any>>;
/**
 * getLast100Receptions
 * @param headers
 * @returns
 */
export declare const getLast100Receptions: (session: Session, agency_id?: number | string) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>>;
/**
 * getLast100Receptions
 * @param headers
 * @returns
 */
export declare const getLast100ReceptionsOnMyAgency: (session: Session, agency_id?: number | string) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>>;
/**
 * getPurchaseOrder
 * @param headers
 * @returns
 */
export declare const getPurchaseOrder: (session: Session, poId: string | number, config?: {
    withLotStocksToMyAgency: boolean;
    withPayee: boolean;
    withReceptions: boolean;
}) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL>>;
/**
 * getGraphQLPurchaseOrderBetweenDates
 * @param headers
 * @returns
 */
export declare const getGraphQLPurchaseOrderBetweenDates: (session: Session, dates: {
    startDate: string;
    endDate: string;
}, config?: {
    ids?: number[] | string[];
    agencyFilter?: boolean;
    agencyId?: number | string;
    id_number?: string;
    shipment_reference?: string;
    agencyNameIlike?: string;
    useProductionAgencyId?: boolean;
    consolidateIdFilter?: boolean;
    lotItemIdExclusion?: number;
    lotStockAgencyId?: number | string;
    lotStockAvailableGt?: number;
    excludeAgencyId?: number | string;
    skipDateFilter?: boolean;
    onlyWithShipmentToMyAgency?: boolean;
    onlyWithLotStocksToMyAgency?: boolean;
    itemId?: number | string;
    reference?: string;
    payeeCategoryId?: number | string;
    payeeId?: number | string;
    betweenIssueDate?: boolean;
    withPODetails?: boolean;
    withLots?: boolean;
    withShipmentPurchaseOrders?: boolean;
    withWebAppRows?: boolean;
    payeeCategoryIds?: number[];
    excludePayeeCategoryIds?: number[];
    withLotStocks?: boolean;
    onlyFirstLot?: boolean;
    discountComparisonOperator?: "_eq" | "_neq" | "_gte" | "_lte" | "_gt" | "_lt";
    discount?: number;
    excludeVoided?: boolean;
    tagId?: number;
    paid?: boolean;
    limit?: number;
}) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>>;
/**
 * deletePurchaseOrder
 * @param headers
 * @param id
 * @returns
 */
export declare const deletePurchaseOrder: (headers: any, id: string | number) => Promise<AxiosUtilsResponse<boolean>>;
/**
 * getPurchaseOrderByIdNumber
 * @param session
 * @param idNumber
 * @returns
 */
export declare const getPurchasesOrderByIdNumber: (session: Session, id_number: string) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>>;
/**
 * OCs de uno o más consolidados con el item facturado en cada línea.
 * La entidad es la de `session`; para otra entidad usar `withSelectedEntity`.
 */
export declare const getPurchaseOrdersByConsolidateIds: (session: Session, consolidateIds: Array<number | string>) => Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>>;
/**
 * POST /purchases/purchase_orders/gen_print_selected.json
 * Impresión masiva de las órdenes indicadas, en orden. Pueden ser de varias
 * entidades; no depende de la entidad seleccionada del usuario.
 */
export declare const generatePurchaseOrdersPDFByIds: (headers: any, body: GenerateSelectedPurchaseOrdersPDFBody) => Promise<AxiosUtilsResponse<GeneratedPurchaseOrdersPDFResult>>;
/** GET /purchases/purchase_orders/check_print_all.json */
export declare const getPurchaseOrdersPDFResult: (headers: any, params: {
    zid: number | string;
    entity_id: number | string;
}) => Promise<AxiosUtilsResponse<PDFResult>>;
/**
 * GET /purchases/purchase_orders/download_pdf_selected
 * PDF de pocas órdenes (máx. 50), generado en la misma petición.
 */
export declare const downloadPurchaseOrdersPDF: (headers: any, body: GenerateSelectedPurchaseOrdersPDFBody) => Promise<AxiosUtilsResponse<ArrayBuffer>>;
