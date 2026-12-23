import { AgencyGraphQL, EmployeeGraphQL, ItemGraphQL, LotGraphQL, LotStockGraphQL, MembershipGraphQL, MovementGraphQL, PriceListGraphQL, ProfileGraphQL, PurchaseOrderGraphQL, ShipmentGraphQL, StockGraphQL, SuggestedPriceGraphQL, TaggingShipmentGraphQL, WebAppRowGraphQL } from "./GraphQL.types";
export type SpecialItem = {
    item: number;
    provider: number;
    region: string;
    fechaEliminacion: string;
    detalles: string;
    tipo: string;
    providerCategory: number;
    specialLabel: string;
};
export type PriceAdjustmentFilterMode = "all" | "include" | "exclude";
export type PriceAdjustmentFilters = {
    itemMode: PriceAdjustmentFilterMode;
    itemIds: number[];
    tipoMode: PriceAdjustmentFilterMode;
    tipos: string[];
    programaMode: PriceAdjustmentFilterMode;
    providerCategoryIds: number[];
};
export type PriceAdjustmentOperation = "add" | "subtract";
export type PriceAdjustmentValueType = "amount" | "percentage";
export type PriceAdjustmentRule = {
    nombre: string;
    prioridad: number;
    activa: boolean;
    operacion: PriceAdjustmentOperation;
    tipoValor: PriceAdjustmentValueType;
    valor: number;
    filtros: PriceAdjustmentFilters;
    fechaEliminacion: string;
};
export type PriceAdjustmentReversalRule = {
    nombre: string;
    activa: boolean;
    sourceRuleId: number;
    fechaEliminacion: string;
};
export type PriceAdjustmentContext = {
    itemId: number;
    tipo?: string;
    providerCategoryId?: number;
};
export type PriceAdjustmentStep = {
    ruleId?: number;
    ruleName: string;
    operation: PriceAdjustmentOperation;
    valueType: PriceAdjustmentValueType;
    value: number;
    appliedAmount: number;
    runningTotal: number;
};
export type PriceAdjustmentResult = {
    basePrice: number;
    finalPrice: number;
    description: string;
    steps: PriceAdjustmentStep[];
};
export type CostCalculationMemo = {
    calculationId?: string;
    detailId?: number;
    itemId: number;
    basePrice: number;
    finalPrice: number;
    description: string;
    steps: PriceAdjustmentStep[];
};
export type CertificationPenaltyHistoryEntry = {
    id: string;
    calculationId: string;
    detailId: number;
    itemId: number;
    sourceRuleId: number;
    sourceRuleName: string;
    reversalRuleId: number;
    reversalRuleName: string;
    amount: number;
    previousPrice: number;
    finalPrice: number;
    employeeId: number;
    employeeName: string;
    agencyId: number;
    createdAt: string;
    bitacoraId?: number;
};
export type UnitCostPenaltyHistoryEntry = {
    id: string;
    detailId: number;
    itemId: number;
    amount: number;
    reason: string;
    previousUnitCost: number;
    finalUnitCost: number;
    employeeId: number;
    employeeName: string;
    agencyId: number;
    createdAt: string;
    bitacoraId: number;
};
export type PriceAdjustmentReversalMatch = {
    sourceRuleId: number;
    sourceRuleName: string;
    reversalRuleId: number;
    reversalRuleName: string;
    appliedAmount: number;
};
export type PriceAdjustmentReversalPlan = {
    status: "eligible" | "ineligible" | "already_applied" | "price_changed";
    reason?: string;
    calculationId?: string;
    detailId?: number;
    itemId: number;
    previousPrice: number;
    finalPrice: number;
    penaltyAmount: number;
    matches: PriceAdjustmentReversalMatch[];
};
export type RejectionPercentageAdjustmentRule = {
    nombre: string;
    prioridad: number;
    activa: boolean;
    operacion: PriceAdjustmentOperation;
    valor: number;
    filtros: PriceAdjustmentFilters;
    fechaEliminacion: string;
};
export type RejectionPercentageAdjustmentContext = {
    itemIds: number[];
    tipo?: string;
    providerCategoryId?: number;
};
export type RejectionPercentageAdjustmentStep = {
    ruleName: string;
    operation: PriceAdjustmentOperation;
    value: number;
    appliedAmount: number;
    runningTotal: number;
};
export type RejectionPercentageAdjustmentResult = {
    basePercentage: number;
    finalPercentage: number;
    description: string;
    steps: RejectionPercentageAdjustmentStep[];
};
export type RejectionCalculationMemo = {
    basePercentage: number;
    finalPercentage: number;
    description: string;
    steps: RejectionPercentageAdjustmentStep[];
};
export type RejectionPercentageApplicationMode = "add" | "replace" | "successive";
export type RejectionPercentageApplication = {
    value: number;
    mode: RejectionPercentageApplicationMode;
};
export type RejectionPercentageLayers = {
    additive: number;
    successive: number[];
};
export type ExtendedInsertBookingBody = {
    movements: Partial<MovementGraphQL>[];
    tagging_shipments?: TaggingShipmentGraphQL[];
    /** Reject the reservation if its origin lacks available stock, including virtual agencies. */
    require_available_stock?: boolean;
};
export type InsertBookingBody = Omit<Partial<ShipmentGraphQL>, "movements"> & ExtendedInsertBookingBody;
export type BookingWriteMovement = {
    id: number;
    entity_id: number | null;
    shipment_id: number;
    item_id: number;
    serial_id: number | null;
    lot_id: number | null;
    booked_quantity: string | number;
    delivered_quantity: string | number | null;
    reference: string | null;
    created_at: string;
    updated_at: string;
};
/** Stock REST (tabla `stocks`, único por entity+item+agency). GraphQL anida un recorte. */
export type StockWriteResponse = Pick<StockGraphQL, "available" | "incoming" | "outgoing"> & {
    id: number;
    entity_id: number;
    item_id: number;
    agency_id: number;
    reorder_point: number | string | null;
    economic_order_quantity: number | string | null;
    created_at: string;
    updated_at: string;
};
/**
 * POST /settings/agencies.json. Mismos campos que AgencyGraphQL; REST usa
 * `city_name` y `virtual_type` entero (no el alias GraphQL `city` / string).
 */
export type AgencyWriteResponse = Omit<AgencyGraphQL, "city" | "virtual_type"> & {
    city_name: string | null;
    virtual_type: number | null;
    agency_type: string | null;
    city_id: number | null;
    district_id: number | null;
    neighborhood_id: number | null;
    cost_center_id: number | null;
};
/** Campos del envío devuelto por las mutaciones REST de bookings. */
export type BookingWriteResponse = Pick<ShipmentGraphQL, "id" | "zid" | "needs_transport" | "booker_id" | "agency_from_id" | "agency_to_id" | "planned_delivery" | "created_at" | "shipped" | "delivered" | "voided" | "returned"> & {
    entity_id: number;
    id_number: string | null;
    reference: string | null;
    payee_id: number | null;
    creator_id: number;
    updater_id: number;
    updated_at: string;
    delivered_at: string | null;
    deliverer_id: number | null;
    movements_count: number;
    lock_version: number;
    movements: BookingWriteMovement[];
    stocks: StockWriteResponse[];
    tagging_shipments?: (TaggingShipmentGraphQL & {
        entity_id: number;
        created_at: string;
        updated_at: string;
    })[];
};
export type ConsolidatePurchaseOrderAttributes = {
    [index: number]: {
        consolidated: string;
        id: string;
    };
};
export type NewConsolidatedBody = {
    consolidate: {
        name: string;
        description: string;
        purchase_orders_attributes: ConsolidatePurchaseOrderAttributes;
        /** Texto libre. La webapp envía ahí el JSON serializado que necesite. */
        memo?: string;
    };
};
export type HTMLDataTableDeliveries = {
    draw: number;
    recordsTotal: number;
    recordsFiltered: number;
    data: Array<DeliveryHTMLDataTable>;
};
export type DeliveryHTMLDataTable = {
    zid: string;
    id: string;
    ref: string;
    nt: string;
    pd: string;
    dt: string;
    af: string;
    af_id: number;
    at: string;
    at_id: number;
    d: string;
    i: number;
    m: string;
    mem: string;
    ra: string;
    DT_RowId: string;
};
export type DischargeDetailsAttributes = {
    [index: number]: {
        purchase_order_id: number;
        amount: string;
    };
};
export type NewDischargeBody = {
    discharge: {
        id_number?: string;
        payee_id: number | string;
        date: string;
        discharge_method_id: number | string;
        reference?: string;
        memo?: string;
        discharge_details_attributes: DischargeDetailsAttributes;
    };
};
export type CreateDischargeDetailsBody = {
    payee_id: number;
    date: string;
    discharge_method_id: number;
    reference?: string;
    receipt?: string;
    memo?: string;
    details: {
        purchase_order_id: number;
        amount: number;
    }[];
};
/** Campos que `PUT /purchases/discharges/:id` permite sin rearmar el egreso. */
export type UpdateDischargeBody = {
    reference?: string;
    receipt?: string;
    memo?: string;
};
export type CreateEntryBody = {
    date: string;
    reference?: string;
    memo?: string;
    amount: number;
    credit_account_id: number;
    debit_account_id: number;
};
export type NewEntryBody = {
    entry: {
        date: string;
        reference?: string;
        memo?: string;
        account_id: number | string;
        amount: string;
        splits_attributes: {
            [index: number]: {
                account_id: number | string;
                amount: string;
            };
        };
    };
};
export type LoteRecordBody = {
    lote_id: string;
    agency_id: string;
    lote_name: string;
    created_at: string;
    employee_id: string;
    employee_name: string;
    retenido: number;
};
export type UpdateLoteBody = {
    lot: {
        name?: string;
        description: string;
        item_id?: number;
    };
};
export type LoteWithPurchaseFormatedSchema = PurchasesDataTableListFormatedSchema & {
    id_lote: number;
    name_lote: string;
    item: string;
    created_at: string;
    weight: string;
    baskets: number;
    editable: boolean;
};
export type LoteDescription = {
    id: number;
    active: boolean;
    name: string;
    description: string;
    description_baskets: BasketSchema[];
    baskets_quantity: number;
    availableByBaskets: number;
    entity_id: number;
    created_at: string;
    updated_at: string;
    item_id: number;
    expires: string;
    id_number: number | null;
    stock_actual: LotStockGraphQL;
    stocks: {
        [key: string]: LotStockGraphQL | string;
    };
};
export type LoteSchema = {
    id: number;
    lot_id: number;
    entity_id: number;
    agency_id: number;
    available: string;
    incoming: string;
    outgoing: string;
    created_at: string;
    updated_at: string;
    baskets: BasketSchema[];
    availableByBasket: number;
    baskets_quantity: number;
    lot: {
        id: number;
        active: boolean;
        name: string;
        description: string;
        entity_id: number;
        created_at: string;
        updated_at: string;
        item_id: number;
        expires: string;
        id_number: number | null;
        item: ItemGraphQL;
    };
};
export type LoteProcesadoSchema = {
    lote_id: string;
    lote_name: string;
    delivery_date: string;
    purchase_date: string;
    proveedor: string;
    recepcion: string;
    verdura: string;
    pesoNeto: string;
    canastas: string;
    pesoNetoPorCanasta: string;
    rechazo: string;
};
export type PoBasketType = {
    [key: string]: {
        lot_id: string;
        rBaskets: number;
        qcBaskets: number;
    };
};
export type ItemAssociatedLots = {
    lots: LotGraphQL[];
    item: ItemGraphQL;
    recepciones_basket_item_id: number;
    poBasket: PoBasketType;
};
export type MotivoRechazo = {
    Nombre: string;
    relatedItems?: number[];
};
export type CCPorcentajeRechazo = {
    id?: number;
    item_id: number;
    porcentaje: number;
};
export type SolicitudEliminacionPO = {
    purchase_order_id_number: string;
    purchase_order_id: number;
    employee_id: number;
    employee_name: string;
    description: string;
    action_description: string;
    status: string;
};
export type PesoMaximoPorCanasta = {
    item_id: number;
    weight_limit: number;
};
export type PoDiscountHistoryType = "rechazo_recepcion_automatico_base" | "rechazo_recepcion_manual" | "rechazo_recepcion_manual_actualizacion" | "rechazo_cc_operativo_manual" | "rechazo_cc_operativo_manual_elotin_peso" | "rechazo_cc_operativo_manual_elotin_cantidad" | "rechazo_cc_admin_manual_reemplazo" | "rechazo_cc_admin_manual_actualizacion" | "rechazo_cc_admin_manual_descuento_masivo_reemplazo" | "rechazo_cc_admin_manual_descuento_masivo_actualizacion" | "rechazo_regla_automatica";
export type PoDiscountHistoryEntry = {
    discount: number;
    description: string;
    agency_id: number;
    employee_id: number;
    employee_name: string;
    created_at: string;
    type: PoDiscountHistoryType;
    successive?: boolean;
    /** Motivo ingresado por el usuario al editar el porcentaje (campo Observaciones). */
    observations?: string;
};
export type PoDiscountHistory = {
    purchase_order_id: number;
    purchase_order_id_number: string;
    discounts: PoDiscountHistoryEntry[];
};
export type UpdateOchAndDisResult = {
    rejectionPercentage: number;
    rejectionLayers: RejectionPercentageLayers;
    rejectionCalculations?: RejectionCalculationMemo;
    newlyAppliedSteps: RejectionPercentageAdjustmentStep[];
};
export type AuthorizationUpdateDiscountPO = {
    id?: number;
    discount: number;
    primerMotivoRechazo: string;
    segundoMotivoRechazo: string;
    tercerMotivoRechazo: string;
    otrosMotivosRechazo: string;
    observaciones: string;
    agency_from_id: number;
    employee_id: number;
    id_number: string;
    item_name?: string;
    item_id?: number;
};
export type RegisterMotivosRechazoBody = {
    Canastas?: string;
    Razon_primaria: string;
    Razon_secundaria: string;
    Razon_terciaria: string;
    Otras_razones?: string;
};
export type CreatePriceListBody = Partial<PriceListGraphQL> & {
    payee_category_ids: string[];
};
export type ProfileResponse = {
    profile: ProfileGraphQL;
    memberships: MembershipGraphQL[];
};
export type PurchasesListResponseSchema<T> = {
    draw: number;
    recordsTotal: number;
    recordsFiltered: number;
    data: T[];
    vendors?: BasicIdNameSchema[];
    vendor_categories?: BasicIdNameSchema[];
};
export type HTMLPurchasesListSchema = {
    z: string;
    i: string;
    ref: string;
    dte: string;
    o: string;
    ven: string;
    inv: string;
    ct: string;
    itms: 1;
    tot: string;
    due: string;
    r: string;
    r2: string;
    DT_RowId: string;
    dis: string;
    och: string | null;
    rd: string;
};
export type PurchasesDataTableListFormatedSchema = {
    id: string;
    zid: string;
    id_number: number;
    no_orden: number;
    dte: Date;
    o: boolean;
    vendor: string;
    po_editable: boolean;
    dis: number;
    och: number;
    rd: string;
};
export type UpdatePurchaseOrderBody = {
    purchase_order: {
        lock_version?: number;
        issue_date?: string;
        shipment_reference?: string;
        id_number?: string;
        discount?: number;
        other_charges?: number;
        memo?: string;
        payee_id?: number | string;
        reference?: string;
        origin?: string;
        purchase_order_details_attributes?: {
            [key: string]: {
                id?: string | number;
                unit_cost?: string | number;
                item_id: string | number;
                cost?: string | number;
                booked_quantity?: string | number;
                reference?: string;
                lot_delivered_quantity?: Array<string | number>;
            };
        };
    };
};
export type PurchaseOrderReceptionDetails = {
    id: number;
    purchase_order_detail_id: number;
    reception_id: number;
    quantity: string;
    item_id: number;
    lot_delivered_quantity: string[];
    lot_name: string[];
    lot_expire: string[];
    serial_name?: any;
    serial_description?: any;
    lot_description: string[];
    bundle_id?: any;
};
export type PurchaseOrderReception = {
    id: number;
    agency_id: string;
    entity_id: string;
    invoice_number?: any;
    reception_details: PurchaseOrderReceptionDetails[];
};
export type NewPurchaseOrderResponse = {
    purchase_order: PurchaseOrderGraphQL;
    purchasers: EmployeeGraphQL[];
    purchasersList: SelectFieldOption[];
};
export type PurchaseOrderGeneralInfo = {
    incoterm_id: number;
    currency_id: number;
    charge_term_id: number;
};
export type SelectFieldOption = {
    value: any;
    label: string;
};
export type DataTablesFilterBody = {
    start: number;
    length: number;
    tag?: string;
    agency?: string;
    agency_from?: string;
    search?: {
        value: string;
        regex: boolean;
    };
    order: {
        [key: string]: {
            column: string;
            dir: string;
        };
    };
    Desde?: string;
    Hasta?: string;
    vendor?: string;
    vendor_category?: string;
    item?: string;
};
export type BasicIdNameSchema = {
    id: number;
    name: string;
};
export type ObjectKeyString<T> = {
    [key: string]: T;
};
export type GeneratePDFBody = {
    s_date: string;
    e_date: string;
    print_template: number | string;
};
export type GenerateSelectedDischargesPDFBody = {
    ids: Array<number | string>;
    print_template?: number | string;
};
export type GenerateSelectedPurchaseOrdersPDFBody = {
    ids: Array<number | string>;
    print_template: number | string;
};
export type PrintTemplateRow = {
    id?: number;
    title?: string | null;
    header?: boolean | null;
    column?: boolean;
    index?: number;
    size?: number | null;
    variable_size?: boolean;
    print_template_id?: number;
    print_template_for_form_group_id?: number | null;
    _destroy?: boolean;
};
export type PrintTemplateCell = {
    id?: number;
    header?: boolean | null;
    row?: number;
    column?: number;
    value?: string | null;
    colspan?: number;
    print_template_id?: number;
    print_template_for_form_group_id?: number | null;
    _destroy?: boolean;
};
export type PrintTemplate = {
    id: number;
    name: string;
    operation_id: number;
    font_family: string;
    font_size: string;
    active?: boolean;
    width?: number;
    height?: number;
    top_margin?: number;
    left_margin?: number;
    body_columns?: number;
    print_template_rows?: PrintTemplateRow[];
    print_template_cells?: PrintTemplateCell[];
};
export type NewPrintTemplateBody = Partial<Omit<PrintTemplate, "id">> & {
    name: string;
    operation_id: number;
    font_family: string;
    font_size: string;
    print_template_rows_attributes?: PrintTemplateRow[];
    print_template_cells_attributes?: PrintTemplateCell[];
};
export type DocumentPrint = {
    id: number;
    active: boolean;
    operation_id: number;
    print_template_id: number;
    notes?: string | null;
};
export type NewDocumentPrintBody = {
    active?: boolean;
    operation_id: number;
    print_template_id: number;
    notes?: string;
};
export type GeneratedPDFResult = {
    status: number;
    zid: number;
};
export type PDFResult = {
    status: number;
    percentage: number;
    message: string;
};
export type GenericStepResponse = {
    msg: string;
    step: string;
};
export type BasketSchema = {
    total: number;
    id: number;
    color: string;
};
export type ItemWithPrices = ItemGraphQL & {
    suggested_prices: Array<SuggestedPriceGraphQL>;
};
export type WebAppTableBody<T> = {
    temp_purchase_order_id?: string;
    webapp_row: {
        data: T;
    };
};
export type WebAppTableUpdateResponse<T = {
    Nombre: string;
}> = {
    id: number;
    webapp_table_id: number;
    data: T;
    creator_id: number;
    updater_id: number | null;
    created_at: string;
    updated_at: string;
};
export type WebAppTableBulkCreateBody<T> = {
    webapp_rows: Array<{
        data: T;
    }>;
};
export type WebAppTableBulkUpdateBody<T> = {
    webapp_rows: Array<{
        id: number | string;
        data: Partial<T>;
    }>;
};
export type WebAppTableBulkResponse<T> = {
    webapp_rows: WebAppTableUpdateResponse<T>[];
    count: number;
};
export type WebAppTableCreateBody = {
    name: string;
    rows_structure: string[];
    rows_type: string[];
};
export type WebAppRowAssociationItem = {
    id: number;
    rowable_type: string;
    rowable_id: number;
};
export type WebAppRowAssociateBody = {
    temp_purchase_order_id?: number | string;
    temp_invoice_id?: number | string;
    temp_shipment_id?: number | string;
    temp_employee_id?: number | string;
    temp_work_order_id?: number | string;
    temp_payee_id?: number | string;
};
export type WebAppRowAssociateResponse = {
    webapp_row_id: number;
    associations: WebAppRowAssociationItem[];
    newly_created: WebAppRowAssociationItem[];
};
export type WebAppRowDissociateBody = WebAppRowAssociateBody & {
    all?: boolean;
};
export type WebAppRowDissociateResponse = {
    webapp_row_id: number;
    removed_count: number;
    associations: WebAppRowAssociationItem[];
};
export type GraphQLToken = {
    status: number;
    message: string;
    token: string;
    expires: string;
    expiresMsg: string;
    graphqlUrl: string;
};
export type AxiosUtilsResponse<T> = {
    error?: boolean;
    msg?: string;
    userMsg?: string;
    data?: T;
    /** `true` cuando la llamada no terminó dentro del timeout permitido. */
    timeout?: boolean;
};
export type MonthsType = {
    ene: number;
    feb: number;
    mar: number;
    abr: number;
    may: number;
    jun: number;
    jul: number;
    ago: number;
    sep: number;
    oct: number;
    nov: number;
    dic: number;
};
export declare const MONTHS: {
    ene: number;
    feb: number;
    mar: number;
    abr: number;
    may: number;
    jun: number;
    jul: number;
    ago: number;
    sep: number;
    oct: number;
    nov: number;
    dic: number;
};
export type POHistoryMassive = {
    id: number;
    finalizada?: boolean;
    originalOtherCharges: number;
    originalDiscount: number;
    originalLayers?: RejectionPercentageLayers;
    revertida?: boolean;
    /** memo del listado, para actualizar rejectionPercentage sin volver a consultar la OC */
    memo?: string | object | null;
};
export type BitacoraPOMassive = {
    operationType?: "rejection_adjustment" | "certification_penalty" | "unit_cost_penalty";
    accion: string;
    discount?: number | string;
    other_charges?: number | string;
    penaltyAmount?: number;
    penaltyReason?: string;
    payeeCategoryId?: number | string;
    itemId?: number | string;
    fechaDesde?: string;
    fechaHasta?: string;
    purchaseOrders: POHistoryMassive[];
    modificadoPor: string;
    employeeId: number;
    fechaCreacion: string;
    observations: string;
    replace: boolean;
    successive?: boolean;
    desprocesar?: boolean;
    lbsBuenas?: number;
    lbsMalas?: number;
    calculated_discount_from_lbs?: number;
    manual_override?: boolean;
    manual_discount?: number;
};
/**
 * Filtro aplicado al generar un consolidado.
 * Lista genérica: para agregar un filtro nuevo basta con empujar otro ítem
 * ({ key, label, value }) sin cambiar el modelo de ConsolidatedHistory.
 */
export type ConsolidatedAppliedFilter = {
    key: string;
    label: string;
    value: string;
    raw?: unknown;
};
export type ConsolidatedHistory = {
    creadoPor: string;
    fechaCreacion: string;
    grupos: ConsolidateGroup[];
    pdfLink: string;
    filtros?: ConsolidatedAppliedFilter[];
};
export type ConsolidateGroup = {
    purchaseOrderIds: number[];
    /**
     * Números de orden (PO id_number). Se envían en `memo` al consolidar y
     * Baculo los usa para la referencia del asiento, que es varchar(255).
     * Opcional: los historiales anteriores no los tienen.
     */
    purchaseOrderNumbers?: string[];
    payeeId: number;
    finalizado: boolean;
    msgError: string;
    consolidatedId: number;
    payeeName: string;
};
export type CostoSemanalSpecialItem = {
    specialItemId: number;
    lunMar: number;
    mieJue: number;
    vieSabDom: number;
};
export type PurchaseOrderCosto = {
    id: number;
    finalizado?: boolean;
    msgResultado?: string;
    fecha: string;
    memo?: string;
    payee_id?: number;
    reference?: string;
    discount?: number;
    purchase_order_details: {
        id: number;
        item_id: number;
        unit_cost: number;
        calculo?: string;
        precioBase?: number;
    }[];
};
export type PurchaseOrderFinancialDetail = {
    id?: number | string | null;
    item_id?: number | string | null;
    booked_quantity?: number | string | null;
    delivered_quantity?: number | string | null;
    booked?: number | string | null;
    delivered?: number | string | null;
    quantity?: number | string | null;
    unit_cost?: number | string | null;
};
export type PurchaseOrderDetailCostAttribute = {
    id: number;
    item_id: number;
    unit_cost: number;
    cost: number;
};
export type CalculatePurchaseOrderFinancialsInput = {
    details?: PurchaseOrderFinancialDetail[] | null;
    /** % de rechazo de origen, o el % final ya guardado en el memo */
    rejectionPercentage?: number | string | null;
    /** capas de usuario (antes de reglas). Si no se pasan, se leen del memo */
    rejectionLayers?: RejectionPercentageLayers;
    /** delta a aplicar sobre las capas actuales */
    rejectionApplication?: RejectionPercentageApplication;
    /** memo de la OC, para recuperar el % de origen y no apilar dos veces las reglas */
    memo?: string | object;
    /** reglas activas; si no se pasan, el % se usa tal cual */
    rules?: Array<RejectionPercentageAdjustmentRule | WebAppRowGraphQL<RejectionPercentageAdjustmentRule>>;
    ctx?: RejectionPercentageAdjustmentContext;
};
export type CalculatePurchaseOrderFinancialsResult = {
    subtotal: number;
    discount: number;
    /** % de rechazo efectivo con el que se calculó el descuento */
    rejectionPercentage: number;
    /** capas de usuario (antes de reglas), para guardar en el memo */
    rejectionLayers: RejectionPercentageLayers;
    /** trazabilidad de las reglas aplicadas, para guardar en el memo */
    rejectionCalculations?: RejectionCalculationMemo;
};
export type CostoSemanal = {
    item: number;
    lunMar: number;
    mieJue: number;
    vieSabDom: number;
};
export type BitacoraCostosItems = {
    costos: CostoSemanal[];
    costosEspeciales: CostoSemanalSpecialItem[];
    costosActualizados: PurchaseOrderCosto[];
    costosEspecialesActualizados: PurchaseOrderCosto[];
    fechas: {
        lunes: string;
        martes: string;
        miercoles: string;
        jueves: string;
        viernes: string;
        sabado: string;
        domingo: string;
    };
    accion: string;
    modificadoPor: string;
    fechaCreacion: string;
};
export type WeeklyCostPeriod = "lunMar" | "mieJue" | "vieSabDom";
export type WeeklyCostMatrixSource = "especial" | "general" | "fallback";
export type WeeklyCostMatrix = {
    costos: CostoSemanal[];
    costosEspeciales: CostoSemanalSpecialItem[];
    fechas: BitacoraCostosItems["fechas"];
};
export type CalculateItemPriceFromWeeklyMatrixInput = {
    itemId: number;
    date: string;
    region?: string;
    tipo?: string;
    providerId?: number;
    providerCategoryId?: number;
    matrix?: WeeklyCostMatrix | null;
    specialItems?: Array<SpecialItem | WebAppRowGraphQL<SpecialItem>>;
    rules?: Array<PriceAdjustmentRule | WebAppRowGraphQL<PriceAdjustmentRule>>;
    skipRuleIds?: Iterable<number>;
};
export type CalculateItemPriceFromWeeklyMatrixResult = PriceAdjustmentResult & {
    source: WeeklyCostMatrixSource;
    period: WeeklyCostPeriod;
    specialItemId?: number;
    /** categoría (programa) del proveedor con la que se filtraron las reglas */
    providerCategoryId?: number;
};
export type DischargeHistory = {
    creadoPor: string;
    fechaCreacion: string;
    grupos: DischargeGroup[];
    pdfLink: string;
    initialIdNumber: string;
};
export type DischargeGroup = {
    purchaseOrders: {
        id: number;
        due: string;
    }[];
    discharge_id: number;
    finalizado: boolean;
    msgError: string;
    description: string;
    payee_id: number;
    id_number: string;
};
export type TransformedObject = {
    form_submission_values_attributes: {
        [key: string]: {
            form_field_id: string;
            value: string;
            groups_path: string;
        };
    };
    form_id: number;
    document_id: string;
    document_type: string;
    reference: string;
    zid: number;
    id_number?: string;
};
export declare const UNIDADES_DE_MEDIDA: {
    label: string;
    value: string;
    stocks_only_integer: boolean;
}[];
export type SearchItemParams = {
    start: string;
    length: string;
    search: {
        value: string;
        regex: "false" | "true";
    };
};
export type HTMLItemListSchema = {
    zid: string;
    cod: string;
    act: string;
    name: string;
    stck: string;
    sell: string;
    purch: string;
    cat: string;
    cat_note: string;
    vat: string;
    warr: string;
    ra: string;
    DT_RowId: string;
};
export type ResponseItemList = {
    draw: number;
    recordsTotal: number;
    recordsFiltered: number;
    data: Array<HTMLItemListSchema>;
};
export type ItemDataTable = {
    zid: number;
    itemId: number;
    name: string;
    stck: string | null;
    act: string | null;
    sell: string | null;
    purch: string | null;
    vat: string | null;
    cat: string;
    warr: string;
    cat_note: string;
    DT_RowId: number;
};
export type Template = {
    hoja: string;
    nombre: string;
    version: number;
    etiqueta: string;
    creadoPor: string;
    fechaCreacion: string;
    marginTop: number;
    marginLeft: number;
    verticalGap: number;
    horizontalGap: number;
    templateBorder: number;
    pageBorder: number;
    barCodeHeight: number;
};
export type HistoryTemplate = Template & {
    id_plantilla: number;
};
export type TipoMuestra = {
    creadoPor: string;
    fechaCreacion: string;
    nombre: string;
    agency_id: string;
    description: string;
};
export type Programacion = {
    id_number: string;
    payee_id: number;
    item_id: number;
    variedad: string;
    variedad_name: string;
    fecha_siembra: string;
    lugar: string;
    cantidad_medida: string;
    unidad_medida: string;
    procentaje_entrega_cosecha: number;
    observaciones: string;
    fecha_cosecha_inicio: string;
    fecha_cosecha_fin: string;
    prestamo_maximo_pos_gtq: number;
    estado: "en_curso" | "completada" | "eliminada";
    observaciones_cierre: string;
    purchase_orders: Partial<PurchaseOrderGraphQL>[];
};
export type RejectionWebAppTableObject = {
    webapp_table: {
        [key: string]: string;
    };
    rejection_select: {
        value: string;
        label: string;
    }[];
    rejection_list: string[];
};
export type ReceptionType = {
    Codigo: string;
    Nombre: string;
};
export type ProviderRestrictionMode = "include" | "exclude";
export type ProviderRestrictionRule = {
    payee_id: number;
    mode: ProviderRestrictionMode;
    values: Array<string | number>;
    start_date?: string;
    end_date?: string;
    motivo?: string;
    fechaEliminacion?: string;
};
export type ProviderRestrictionCheckResult = {
    allowed: true;
} | {
    allowed: false;
    title: string;
    description: string;
    mode: ProviderRestrictionMode;
    matchedValues: string[];
};
export type ProviderReceptionExceptionMode = "allow" | "block";
/**
 * Permanent matrix state for one provider and reception type.
 * Missing rows and missing item ids are allowed by default.
 */
export type ProviderReceptionBlockRule = {
    payee_id: number;
    reception_type_code: string;
    blocked_item_ids: Array<string | number>;
    fechaEliminacion?: string;
};
/** A dated override applied on top of the permanent provider matrix. */
export type ProviderReceptionException = {
    payee_id: number;
    reception_type_code: string;
    mode: ProviderReceptionExceptionMode;
    item_ids: Array<string | number>;
    start_date: string;
    end_date: string;
    motivo: string;
    fechaEliminacion?: string;
};
export type QueueShipmentsForm = {
    creadoPor: string;
    fechaCreacion: string;
    formSubmited: {
        booker_id: number;
        agency_from_id: number;
        transporter: string;
        planned_shipping: string;
        planned_delivery: string;
        shipment_reference: string;
        agency_to_id: number;
        purchase_orders: {
            id: number;
            lot_id: number;
            booked_quantity: number;
            item_id: number;
            id_number: string;
        }[];
    };
    estado: string;
    agency_id: number;
    apiStep?: number;
    shipment_id?: number;
    description: string;
    timeStamp?: number;
};
export type receptionType = {
    [key: string]: {
        agency_id: string;
        received_at: string;
        purchase_order_id: string;
        entity_id: string;
        needs_transit: string;
        invoice_number: string;
        reception_details_attributes: receptionDetailsType;
    };
};
export type receptionDetailsType = {
    [key: string]: {
        item_id: string;
        purchase_order_detail_id: string;
        lot_delivered_quantity: string[];
        lot_name: string[];
        lot_expire: string[];
        lot_description: string[];
    };
};
export type RowDataType = {
    id: any;
    [key: string]: any;
};
export type GenericDynamicTableColumn = {
    name: string;
    label: string;
    type: "checkbox" | "textField" | "selectField" | "label" | "hidden";
    integer?: boolean;
    options?: SelectFieldOption[];
    cell?: (row: RowDataType) => any;
    loadingOptions?: boolean;
    textFieldType?: "number";
    width?: number;
    disabled?: boolean;
    onChange?: (row: RowDataType, value: any, setTableValue: (columnName: string, newValue: any) => void) => void;
    headerClassName?: string;
    cellClassName?: string;
};
export type JsonMemoType = {
    additionalInfo?: string;
    qualityControlBaskets?: string[];
    elotinUnitsPerPound?: string;
    originalNetWeight?: number;
    originalNetWeightLines?: Array<{
        weight: number;
    }>;
    /** Legacy typo written by older radicchio receptions. */
    originalNetWeighLines?: Array<{
        weight: number;
    }>;
    radicchioConversion?: RadicchioConversionMemo;
    confirmed?: boolean;
    rejectionPercentage?: number;
    rejectionLayers?: RejectionPercentageLayers;
    costCalculations?: CostCalculationMemo[];
    certificationPenaltyHistory?: CertificationPenaltyHistoryEntry[];
    unitCostPenaltyHistory?: UnitCostPenaltyHistoryEntry[];
    rejectionCalculations?: RejectionCalculationMemo;
};
export type RadicchioBoxes = {
    9: number;
    12: number;
    15: number;
};
export type RadicchioConversionActor = {
    employeeId: number;
    name: string;
};
export type RadicchioConversionHistoryEntry = {
    revision: number;
    boxes: RadicchioBoxes;
    packedUnits: number;
    remainingUnits: number;
    remainderReason?: string;
    totalBoxes: number;
    changedAt: string;
    changedBy: RadicchioConversionActor;
};
export type RadicchioConversionMemo = {
    schemaVersion: 1;
    status: "pending" | "converted";
    sourceItemId: number;
    targetItemId: number;
    receivedUnits: number;
    boxes: RadicchioBoxes;
    packedUnits: number;
    remainingUnits: number;
    remainderReason?: string;
    totalBoxes: number;
    revision: number;
    pendingAt: string;
    updatedAt?: string;
    updatedBy?: RadicchioConversionActor;
    history: RadicchioConversionHistoryEntry[];
};
export type CloseOpenWorkOrderDetailInput = {
    id: number | string;
    item_id?: number | string | null;
    bundle_id?: number | string | null;
    cost_center_id?: number | string | null;
    lot_id?: number | string | null;
    serial_id?: number | string | null;
    booked_quantity?: number | string;
    delivered_quantity?: number | string;
    reference?: string | null;
    _destroy?: boolean;
};
export type CloseOpenWorkOrderBody = {
    production_work_order: {
        work_order_details_attributes?: CloseOpenWorkOrderDetailInput[];
    };
};
export type CloseOpenWorkOrderResponse = {
    id: number;
    closed: boolean;
    closed_at?: string | null;
    id_number?: string | null;
};
export type OpenWorkOrdersDataTableRow = {
    zid: string;
    num: string;
    odt: string;
    ag: string;
    asg: string;
    rsp: string;
    tg: string;
    lns: number;
    act: string;
    DT_RowId: string;
};
export type OpenWorkOrdersDataTableResponse = {
    draw: number;
    recordsTotal: number;
    recordsFiltered: number;
    data: OpenWorkOrdersDataTableRow[];
};
export type PermissionAction = {
    key: string;
    label: string;
};
export type PermissionGroup = {
    id: string;
    label: string;
    actions: PermissionAction[];
};
export type WebappRole = {
    name: string;
    description?: string;
    permission_keys: string[];
    fechaEliminacion?: string;
};
export type WebappEmployeeRole = {
    employee_id: number;
    role_id: number;
    fechaEliminacion?: string;
};
export type WebappAccessContext = {
    employeeId: number;
    email: string;
    superAdmin: boolean;
    roleId: number | null;
    roleName: string | null;
    assignmentId: number | null;
    assignment: WebappEmployeeRole | null;
    permissionKeys: string[];
};
export type WebappRbacConfig = {
    rolesTableVar: string;
    employeeRolesTableVar: string;
    allPermissionKeys: readonly string[];
    superAdminEmailSuffixes?: readonly string[];
    /**
     * How long the app-wide RBAC snapshot (roles + assignments) is reused.
     * One Redis key per webapp. Defaults to 60s. Set to `0` to skip Redis.
     */
    accessCacheTtlMs?: number;
};
export type PieceworkDetailZauru = {
    id: number;
    piecework_id: number;
    employee_id: number;
    piecework_type_id: number;
    piecework_type_name?: string | null;
    piecework_type_measurement_unit?: string | null;
    quantity: number;
    value?: number | string | null;
    reference?: string | null;
    payroll_id?: number | null;
    includes_bonus?: boolean | null;
    overtime?: boolean | null;
    force_whole_week_bonuses_with_other_bonused_piecework_types?: boolean | null;
    entity_id?: number | null;
    created_at?: string;
    updated_at?: string;
};
export type PieceworkZauru = {
    id: number;
    zid: number;
    date: string;
    notes: string | null;
    paid: boolean;
    paid_at?: string | null;
    value?: number | string | null;
    supervisor_id: number;
    agency_id: number;
    entity_id?: number;
    creator_id?: number;
    updater_id?: number;
    piecework_details_count?: number;
    created_at?: string;
    updated_at?: string;
    piecework_details?: PieceworkDetailZauru[];
};
export type PieceworkDetailAttributes = {
    id?: number;
    _destroy?: "1";
    employee_id?: number;
    piecework_type_id?: number;
    quantity?: number;
    reference?: string;
};
export type CreatePieceworkBody = {
    supervisor_id: number;
    date: string;
    notes: string;
    piecework_details?: PieceworkDetailAttributes[];
};
export type UpdatePieceworkBody = {
    notes?: string;
    date?: string;
    supervisor_id?: number;
    piecework_details?: PieceworkDetailAttributes[];
};
