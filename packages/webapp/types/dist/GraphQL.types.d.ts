export type FormDocumentType = "payee" | "item" | "bundle" | "entry" | "shipment" | "invoice" | "credit_note" | "payment" | "purchase_order" | "discharge" | "charge" | "reception" | "case" | "piecework" | "payroll_run" | "payroll" | "personal_time_off_request" | "work_contract" | "work_contract_termination" | "incident" | "item_category" | "employee" | "contract";
export type FormFieldType = "section" | "zauru_data" | "text" | "multi_line_text" | "number" | "percentage" | "email" | "url" | "yes_no" | "date" | "hour" | "country" | "currency" | "gt_departamentos" | "gt_municipios" | "single_select_options" | "multi_select_options" | "image" | "pdf" | "file" | "fixed_columns_table" | "fixed_rows_table";
export type ReceptionDetailsGraphQL = {
    id: number;
    purchase_order_detail_id: number;
    quantity: number;
    item_id: number;
    lot_delivered_quantity: number | number[];
    lot_description: string | string[];
    lot_expire: string | string[];
    lot_name: string | string[];
};
export type ReceptionGraphQL = {
    id: number;
    async_message?: string | null;
    received: boolean;
    voided: boolean;
    received_at: string;
    purchase_order_id: number;
    needs_transit: boolean;
    invoice_number: string;
    memo: string;
    agency_id: number;
    entity_id: number;
    reception_details: ReceptionDetailsGraphQL[];
};
export type PurchaseOrderDetailsGraphQL = {
    item_id: number;
    id: number;
    reference: string;
    unit_cost: number;
    booked_quantity: number;
    delivered_quantity: number;
    tag_id: number;
    item: ItemGraphQL;
    expire_date: string;
};
export type PrintTemplateGraphQL = {
    id: number;
    name: string;
};
export type LotStockGraphQL = {
    id: number;
    available: number;
    incoming: number;
    outgoing: number;
    agency_id: number;
    lot_id: number;
    lot: LotGraphQL;
};
export type LotGraphQL = {
    id: number;
    name: string;
    description: string;
    item_id: number;
    expires: string;
    lot_stocks: LotStockGraphQL[];
};
export type MovementGraphQL = {
    id: number;
    serial_id: string;
    item_id: number;
    booked_quantity: number;
    delivered_quantity: number;
    reference: string;
    lot_id: number;
    lot: LotGraphQL;
};
export type ShipmentGraphQL = {
    id: number;
    zid: number;
    id_number: string;
    reference: string;
    planned_delivery: string;
    planned_shipping: string;
    agency_from_id: number;
    agency_to_id: number;
    transporter_id: number;
    created_at: string;
    needs_transport: boolean;
    payee_id: number;
    income: boolean;
    booker_id: number;
    shipped: boolean;
    shipped_at: string;
    shipper_id: number;
    delivered: boolean;
    delivered_at: string;
    voided: boolean;
    returned: boolean;
    returned_at: string;
    returner_id: number;
    memo: string;
    booking_image?: string | File;
    movements: MovementGraphQL[];
    purchase_orders_by_shipment_reference: PurchaseOrderGraphQL[];
};
export type ShipmentPurchaseOrderGraphQL = {
    shipment_id: number;
    shipment: ShipmentGraphQL;
};
export type TaggingGraphQL = {
    id: number;
    tag_id: number;
    taggeable_id: number;
    taggeable_type: "Case" | "CreditNote" | "PurchaseOrder" | "Discharge" | "Payee" | "Charge" | "Item" | "Bundle";
};
/** Fila de `tagging_purchase_orders`: relación N:M entre una OC y un tag. */
export type TaggingPurchaseOrderGraphQL = {
    id: number;
    purchase_order_id: number;
    tag_id: number;
    entity_id: number;
};
/** Fila de `tagging_cases`: relación N:M entre un caso y un tag. */
export type TaggingCaseGraphQL = {
    id: number;
    case_id: number;
    tag_id: number;
    entity_id: number;
};
/** Fila de `tagging_payees`: relación N:M entre un beneficiario y un tag. */
export type TaggingPayeeGraphQL = {
    id: number;
    payee_id: number;
    tag_id: number;
    entity_id: number;
};
/** Fila de `tagging_bundles`: relación N:M entre un paquete y un tag. */
export type TaggingBundleGraphQL = {
    id: number;
    bundle_id: number;
    tag_id: number;
    entity_id: number;
};
/** Fila de `tagging_charges`: relación N:M entre un cargo y un tag. */
export type TaggingChargeGraphQL = {
    id: number;
    charge_id: number;
    tag_id: number;
    entity_id: number;
};
/** Fila de `tagging_credit_notes`: relación N:M entre una nota de crédito y un tag. */
export type TaggingCreditNoteGraphQL = {
    id: number;
    credit_note_id: number;
    tag_id: number;
    entity_id: number;
};
/** Fila de `tagging_discharges`: relación N:M entre una descarga y un tag. */
export type TaggingDischargeGraphQL = {
    id: number;
    discharge_id: number;
    tag_id: number;
    entity_id: number;
};
export type PurchaseOrderGraphQL = {
    id: number;
    zid: number;
    created_at: string;
    due: string;
    id_number: string;
    memo: string;
    authorized: boolean;
    payee_id: number;
    purchaser_id: number;
    origin: string;
    transport_type: string;
    reference: string;
    issue_date: string;
    shipping_date: string;
    charge_term_id: number;
    agency_id: number;
    currency_id: number;
    incoterm_id: number;
    entity_id: number;
    incoterm_destination: string;
    voided: boolean;
    received: boolean;
    taxable: boolean;
    import: boolean;
    discount: number;
    other_charges: number;
    total: number;
    delivery_date: string;
    shipment_reference: string;
    consolidate_id?: number | null;
    webapp_table_rowables?: {
        webapp_rows?: {
            id: number;
            webapp_table_id: number;
            data?: {
                [key: string]: any;
            };
        };
    }[];
    purchase_order_details: PurchaseOrderDetailsGraphQL[];
    lots: LotGraphQL[];
    receptions: ReceptionGraphQL[];
    shipment_purchase_orders: ShipmentPurchaseOrderGraphQL[];
    tagging_purchase_orders: TaggingPurchaseOrderGraphQL[];
    payee: PayeeGraphQL;
    discharge_details?: DischargeDetailGraphQL[];
};
export type DischargeGraphQL = {
    id: number;
    date?: string;
    memo?: string | null;
    receipt?: string | null;
    reference?: string | null;
    voided?: boolean;
    draft?: boolean;
    amount?: number;
};
export type DischargeDetailGraphQL = {
    id: number;
    amount: number;
    exchange_amount?: number | null;
    purchase_order_id: number;
    discharge_id: number;
    discharge?: DischargeGraphQL;
};
export type TagGraphQL = {
    id: number;
    zid: number;
    name: string;
    description: string;
};
export type SerialGraphQL = {
    id: number;
    id_number: string;
    name: string;
    description: string;
    item_id: number;
    entity_id: number;
    agency_id: number;
    agency_future_id: number;
    created_at: string;
};
export type DocumentAutomaticNumberGraphQL = {
    id: number;
    active: boolean;
    variable_doc_number: number;
    variable_doc_number_digits: number;
    fixed_doc_number: string;
    field_for_doc_number: string;
};
export type PayeeGraphQL = {
    id: number;
    id_number: string;
    name: string;
    tin: string;
    email: string;
    phone: string;
    active: boolean;
    service_provider: boolean;
    payee_category_id: number;
    buyer: boolean;
    vendor: boolean;
    currency_id: number;
    allowed_payment_terms: AllowedPaymentTermGraphQL[];
    address_line_1: string;
    payee_category: PayeeCategoryGraphQL;
};
export type WebAppRowGraphQL<T> = {
    id: number;
    data: T;
    webapp_table_id: number;
    created_at: string;
};
export type PayeeCategoryGraphQL = {
    id: number;
    name: string;
    notes: string;
    vendor: boolean;
    payees_count: number;
    price_list_id: number;
    price_list: PriceListGraphQL;
    payees: PayeeGraphQL[];
};
export type ItemCategoryGraphQL = {
    id: number;
    name: string;
    notes: string;
    items: ItemGraphQL[];
    items_count: number;
    item_super_category_id: number;
    color: string;
    stocks_only_integer: boolean;
};
export type ItemSuperCategoryGraphQL = {
    id: number;
    name: string;
    description: string;
    item_categories: ItemCategoryGraphQL[];
};
export type StockGraphQL = {
    id: number;
    available: number;
    incoming: number;
    outgoing: number;
};
export type ItemGraphQL = {
    id: number;
    name: string;
    stocks_only_integer: boolean;
    code: string;
    item_category_id: number;
    measurement_unit: string;
    description: string;
    active: boolean;
    color: string;
    stockable: boolean;
    product_type: number;
    sellable: boolean;
    quotable: boolean;
    ecommerce: boolean;
    purchasable: boolean;
    weight: number;
    pays_vat: boolean;
    reorder_point: number;
    stocks: StockGraphQL[];
    item_category: ItemCategoryGraphQL;
};
export type ConsolidateGraphQL = {
    id: number;
    id_number: string;
    created_at: string;
    name: string;
    /** Texto libre con los datos extra del consolidado (JSON serializado). */
    memo: string | null;
    purchase_orders: PurchaseOrderGraphQL[];
};
/** Consolidado con lo necesario para saber si su contabilidad quedó completa. */
export type ConsolidateAccountingStateGraphQL = {
    id: number;
    name: string;
    created_at: string;
    electronic_tax_document: string | null;
    /** Partida propia del consolidado; `null` si no se llegó a crear. */
    entry_id: number | null;
    purchase_order_ids: number[];
    total: number;
    /** Partidas de recepción que el consolidado debía haber reemplazado. */
    reception_entries: {
        id: number;
        zid: number;
        amount: number;
    }[];
};
export type EmployeeGraphQL = {
    id: number;
    name: string;
    entity_id: number;
    agency_id: number;
    user_id: number;
    email: string;
    seller: boolean;
    active: boolean;
    accountant: boolean;
    inventory_controller: boolean;
    buyer: boolean;
    support_agent: boolean;
    position: string;
};
export type BundleDetailsGraphQL = {
    id: number;
    item_id: number;
    quantity: number;
    _destroy?: boolean;
};
export type BundleGraphQL = {
    id: number;
    code: string;
    description: string;
    name: string;
    updated_at: string;
    item_category_id: number;
    image5: string;
    bundle_details_count: number;
    force_as_service_for_document_external_storage_service: boolean;
    bundle_details: BundleDetailsGraphQL[];
};
export type InvoiceDetailsGraphQL = {
    id: number;
    bundle_id: number;
    item_bundle_name: string;
    item_bundle_description: string;
    item_id: number;
    price: number;
    unit_price: number;
    quantity: number;
    _destroy?: boolean;
};
export type TaggingInvoiceGraphQL = {
    id: number;
    invoice_id: number;
    tag_id: number;
};
export type TaggingShipmentGraphQL = {
    id: number;
    shipment_id: number;
    tag_id: number;
};
export type InvoiceGraphQL = {
    id: number;
    zid: number;
    id_number: string;
    order_number: string;
    discount_id: number;
    invoice_number: string;
    reference: string;
    date: string;
    paid: boolean;
    subtotal: number;
    currency_id: number;
    total: number;
    due: number;
    payee_id: number;
    seller_id: number;
    memo: string;
    payment_term_id: number;
    issued: boolean;
    agency_id: number;
    needs_delivery: boolean;
    taxable: boolean;
    voided: boolean;
    invoice_image?: string | File;
    order_pdf?: string | File;
    invoice_details: InvoiceDetailsGraphQL[];
    payee: PayeeGraphQL;
    submission_invoices: SubmissionInvoicesGraphQL[];
    tagging_invoices: TaggingInvoiceGraphQL[];
};
export type FormFieldOptionsGraphQL = {
    id: number;
    label: string;
    position: number;
    value: string;
};
export type FormFieldTableHeaderGraphQL = {
    id: number;
    name: string;
    cell_type: "text" | "multi_line_text" | "number" | "yes_no";
    position: number;
};
export type FormFieldGraphQL = {
    id: number;
    form_id: number;
    name: string;
    field_type: FormFieldType;
    hint: string;
    required: boolean;
    default_value: string;
    position: number;
    print_var_name: string;
    settings_form_field_options: Partial<FormFieldOptionsGraphQL>[];
    settings_form_field_table_headers: Partial<FormFieldTableHeaderGraphQL>[];
};
export type FormSubmissionValueGraphQL = {
    id: number;
    form_field_id: number;
    groups_path: string;
    value: string;
    form_submission_id: number;
    settings_form_field: FormFieldGraphQL;
};
export type FormSubmissionGraphQL = {
    id: number;
    zid: number;
    reference: string;
    version: number;
    settings_form_submission_values: FormSubmissionValueGraphQL[];
    settings_form: FormGraphQL;
    created_at: string;
    form_id: number;
    id_number: string;
    voided: boolean;
    user_id: number;
};
export type SubmissionInvoicesGraphQL = {
    id: number;
    invoice_id: number;
    form_submission_id: number;
    settings_form_submission: FormSubmissionGraphQL;
    invoice: InvoiceGraphQL;
    created_at: string;
};
export type SubmissionCasesGraphQL = {
    id: number;
    case_id: number;
    form_submission_id: number;
    settings_form_submission: FormSubmissionGraphQL;
    case: CaseGraphQL;
    created_at: string;
};
export type FormGraphQL = {
    id: number;
    zid: number;
    version: number;
    document_type: FormDocumentType;
    active: boolean;
    name: string;
    description: string;
    settings_form_fields: Partial<FormFieldGraphQL>[];
    settings_form_submissions: FormSubmissionGraphQL[];
};
export type PriceListGraphQL = {
    id: number;
    active: boolean;
    name: string;
    description: string;
    client_exclusive: boolean;
    payee_categories: PayeeCategoryGraphQL[];
};
export type CurrencyGraphQL = {
    id: number;
    name: string;
    prefix: string;
    code: string;
    country: string;
    plural_name: string;
};
export type SuggestedPriceGraphQL = {
    id: number;
    current: boolean;
    currency_id: number;
    amount: number;
    bundle_id: number;
    item_id: number;
    notes: string;
    price_list_id: number;
    flexible_price: boolean;
    item: ItemGraphQL;
    price_list: PriceListGraphQL;
};
export type AllowedPaymentTermGraphQL = {
    id: number;
    payee_category_id: number;
    payment_term_id: number;
};
export type DiscountGraphQL = {
    id: number;
    active: boolean;
    name: string;
    percent: number;
    amount: number;
};
export type AllowedDiscountGraphQL = {
    id: number;
    discount_id: number;
    discount: DiscountGraphQL;
    payment_term_id: number;
    item_id: number;
    bundle_id: number;
};
export type TaggingPaymentGraphQL = {
    id: number;
    payment_id: number;
    tag_id: number;
};
export type PaymentDetailsGraphQL = {
    id?: number;
    payment_id?: number;
    invoice_id: number;
    reference: string;
    amount: number;
    credit_note_id?: number | null;
};
export type PaymentGraphQL = {
    id: number;
    zid?: number;
    id_number: string;
    draft: boolean;
    payee_id: number;
    date: string;
    agency_id: number;
    payment_method_id: number;
    reference: string;
    charger_id: number;
    receipt: string;
    amount?: number;
    voided?: boolean;
    memo?: string | null;
    created_at?: string;
    updated_at?: string;
    payment_details_count?: number;
    payment_details: PaymentDetailsGraphQL[];
    tagging_payments: TaggingPaymentGraphQL[];
};
export type PaymentTermGraphQL = {
    id: number;
    active: boolean;
    memo: string;
    name: string;
    applicable_to_uncategorized_payees: boolean;
    account_from_id: number;
    account_to_id: number;
    allowed_payment_terms: AllowedPaymentTermGraphQL[];
    allowed_discounts: AllowedDiscountGraphQL[];
};
export type PaymentMethodGraphQL = {
    id: number;
    name: string;
    active: boolean;
    avoid_overpay_showing_change: boolean;
};
export type CaseInvoiceGraphQL = {
    invoice: InvoiceGraphQL;
    case: CaseGraphQL;
};
export type CaseSupplyGraphQL = {
    id: number;
    quantity: number;
    item_id: number;
    unit_price: number;
    price: number;
    reference: string;
    serial_id: number;
    _destroy?: boolean;
};
export type CaseGraphQL = {
    id: number;
    id_number: string;
    reference: string;
    serial_id: number;
    critical: boolean;
    taxable: boolean;
    date: string;
    closing_expected_at: string;
    contact_method_id: number;
    symptom: string;
    solution: string;
    warranty: boolean;
    courtesy: boolean;
    memo: string;
    total: number;
    closed: boolean;
    closed_at: string;
    seller_id: number;
    closer_id: number;
    client_id: number;
    agency_id: number;
    responsible_id: number;
    payment_term_id: number;
    case_supplies: CaseSupplyGraphQL[];
    case_invoices: CaseInvoiceGraphQL[];
    submission_cases: SubmissionCasesGraphQL[];
    tagging_cases: TaggingCaseGraphQL[];
    serial: SerialGraphQL;
    responsible: EmployeeGraphQL;
    client: PayeeGraphQL;
    seller: EmployeeGraphQL;
};
export type OauthProfile = {
    id: number;
    uid: number;
    username: string;
    name: string;
    time_zone: string;
    mobile_phone: string;
    admin: boolean;
    selected_entity: number;
    selected_entity_name: string;
    selected_entity_logo: string;
    selected_entity_role: number;
    employee_id: number;
    crm_admin: boolean;
    crm_supervisor: boolean;
    crm_user: boolean;
    currency_id: number;
    currency_name: string;
    currency_prefix: string;
    api_key: string;
    scope: string;
    email: string;
};
export type AgencyGraphQL = {
    id: number;
    zid: number;
    active: boolean;
    ean13: string;
    name: string;
    employee_id: number | null;
    updater_id: number;
    entity_id: number;
    virtual: boolean;
    virtual_type: string | null;
    warehouse: boolean;
    point_of_sale: boolean;
    workshop: boolean;
    factory: boolean;
    contact: string;
    city: string;
    address_line_1: string;
    address_line_2: string;
    phone: string;
    notes: string;
    created_at: string;
    updated_at: string;
    price_list_id: number | null;
    quote: boolean;
    ecommerce: boolean;
    external_storage_service_name: string;
    agency_category_id: number | null;
};
interface Logo {
    url: null | string;
    thumb: {
        url: null | string;
    };
    standard: {
        url: null | string;
    };
    header: {
        url: null | string;
    };
}
export type EntityGraphQL = {
    id: number;
    name: string;
    tin: string;
    country: string;
    currency_id: number;
    entity_type_id: number;
    industry: string;
    web: string;
    notes: string;
    vat: number;
    vat_included: boolean;
    logo: Logo;
    logo_2: Logo;
    created_at: string;
    updated_at: string;
    distributor: number;
    costing_method: string;
    address: string;
    state: string;
    city: string;
    income_tax: number;
    report_logo: Logo;
    distributor_contract_id: number | null;
    producer_contract_id: number | null;
    legal_representative_name: string | null;
    legal_representative_identification: string | null;
    legal_representative_birthday: string | null;
    legal_representative_gender: boolean;
    legal_representative_marital_status: string | null;
    legal_representative_occupation: string | null;
    legal_representative_nationality: string | null;
    exporter_code: string | null;
};
export type MembershipGraphQL = {
    id: number;
    active: boolean;
    current: boolean;
    reference: string;
    starts: string;
    expires: string;
    eternal: boolean;
    entity_id: number;
    notes: string;
    created_at: string;
    updated_at: string;
    licenses_count: number;
    entity: EntityGraphQL;
};
export type ProfileGraphQL = {
    id: number;
    email: string;
    active: boolean;
    admin: boolean;
    name: string;
    address: null | string;
    mobile_phone: string;
    birthday: null | string;
    gender: boolean;
    notes: null | string;
    time_zone: string;
    language: string;
    selected_entity_id: number;
    created_at: string;
    updated_at: string;
    authentication_token: string;
    provider: string;
    provider_token: string;
};
export type VariableGraphQL = {
    id: number;
    name: string;
    value: string;
    kind: string;
    user_id: number | null;
    entity_id: number | null;
    description: string;
    creator: string;
    created_at: string;
    updated_at: string;
};
export type WebAppTableGraphQL = {
    id: number;
    zid: number;
    entity_id: number;
    name: string;
    structure: {
        [key: string]: string;
    };
    creator_id: number;
    updater_id: number;
    created_at: string;
    updated_at: string;
};
export type ProductionWorkOrderDetailGraphQL = {
    id: number;
    work_order_id: number;
    item_id?: number | null;
    bundle_id?: number | null;
    lot_id?: number | null;
    serial_id?: number | null;
    cost_center_id?: number | null;
    booked_quantity: number | string;
    delivered_quantity?: number | string | null;
    reference?: string | null;
    average_cost?: number | string | null;
};
export type ProductionWorkOrderGraphQL = {
    id: number;
    zid?: number;
    id_number?: string | null;
    agency_id: number;
    reference?: string | null;
    order_date: string;
    needs_delivery: boolean;
    closed: boolean;
    voided: boolean;
    closed_at?: string | null;
    assigned_invoice_id?: number | null;
    assigned_agency_id?: number | null;
    assigned_lot_id?: number | null;
    assigned_serial_id?: number | null;
    responsible_id?: number | null;
    tag_id?: number | null;
    memo?: string | null;
    production_work_order_details?: ProductionWorkOrderDetailGraphQL[];
};
export {};
