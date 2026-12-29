"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaymentByIdStringQuery = exports.getPaymentTermByIdStringQuery = exports.getPaymentMethodsStringQuery = exports.getPaymentTermsStringQuery = exports.getSuggestedPricesStringQuery = exports.getCurrenciesStringQuery = exports.getInvoiceFormSubmissionsByInvoiceIdStringQuery = exports.getCaseFormSubmissionsByCaseIdStringQuery = exports.getLastInvoiceFormSubmissionStringQuery = exports.getInvoiceFormSubmissionsByAgencyIdStringQuery = exports.getFormSubmissionByIdStringQuery = exports.getMyCaseFormSubmissionsStringQuery = exports.getFormsByDocumentTypeStringQuery = exports.getFormsStringQuery = exports.getFormByNameStringQuery = exports.getAllFormsStringQuery = exports.getItemByNameStringQuery = exports.getBundleByNameStringQuery = exports.getBundlesByItemCategoryIdStringQuery = exports.getEmployeesByAgencyIdStringQuery = exports.getEmployeesStringQuery = exports.getEmployeeProfileStringQuery = exports.getConsolidatesBetweenDatesStringQuery = exports.getItemsBySuperCategoryStringQuery = exports.getItemsStringQuery = exports.getItemsByCategoryStringQuery = exports.getItemCategoryByIdStringQuery = exports.getSuperCategoryByIdStringQuery = exports.getPayeeByIdStringQuery = exports.getClientCategoriesStringQuery = exports.getProviderCategoriesStringQuery = exports.getPayeeCategoriesStringQuery = exports.getPayeeCategoriesByNotesMatchStringQuery = exports.getPayeeCategoryByIdStringQuery = exports.getWebAppRowsByWebAppTableIdStringQuery = exports.getWebAppTableByIdStringQuery = exports.getWebAppRowStringQuery = exports.getAgenciesStringQuery = exports.getProvidersStringQuery = exports.getPayeesStringQuery = exports.getPurchaseOrdersBetweenDatesStringQuery = exports.getSerialsStringQuery = exports.getLotStocksByAgencyIdStringQuery = exports.getLotsByNameStringQuery = exports.getReceptionsProcessingByPurchaseOrderStringQuery = exports.getBookingByPurchaseOrderAndReferenceStringQuery = exports.getShipmentsStringQuery = exports.getPurchaseOrderStringQuery = exports.getPurchaseOrderByIdNumberStringQuery = exports.getLast100ReceptionsStringQuery = void 0;
exports.getEntriesByReceptionIdsStringQuery = exports.getConsolidateAccountingStatesStringQuery = exports.getTagByNameStringQuery = exports.getPurchaseOrdersByConsolidateIdsStringQuery = exports.getItemByCodeStringQuery = exports.getDischargeByIdStringQuery = exports.getDischargesByReferenceStringQuery = exports.getDischargesByReceiptsQuery = exports.getDischargeMethodsStringQuery = exports.getDischargeDetailsByPurchaseOrderIdsStringQuery = exports.getPurchaseOrdersByIdsStringQuery = exports.getPurchaseOrdersByReferenceStringQuery = exports.getProductionWorkOrderStringQuery = exports.getActivePrintTemplatesByOperationStringQuery = exports.getPrintTemplatesStringQuery = exports.getCasesStringQuery = exports.getInvoicesByAgencyIdStringQuery = exports.getInvoicesStringQuery = void 0;
const getLast100ReceptionsStringQuery = (agency_id) => {
    const conditions = ["voided: {_eq: false}"];
    if (agency_id) {
        conditions.push(`agency_id: {_eq: ${agency_id}}`);
    }
    return `
    query getLast100Receptions {
      purchase_orders(
        limit: 100, 
        order_by: {
          created_at: desc
        }, 
        where: {
          ${conditions.join(", ")}
        }
        ) {
        id
        created_at
        due
        id_number
        memo
        payee_id
        issue_date
        discount
        other_charges
        authorized
        received
        transport_type
        shipment_reference
        reference
        purchase_order_details {
          item_id
          id
          reference
          booked_quantity
          delivered_quantity
          unit_cost
        }
        lots(where: {active: {_eq: true}}) {
          id
          name
          description
          item_id
        }
      }
    }
    `;
};
exports.getLast100ReceptionsStringQuery = getLast100ReceptionsStringQuery;
const getPurchaseOrderByIdNumberStringQuery = (id_number) => `
query getPurchaseOrderByIdNumber {
  purchase_orders(where: {id_number: {_eq: "${id_number}"}}) {
    id
    created_at
    due
    id_number
    memo
    payee_id
    transport_type
    reference
    incoterm_destination
    issue_date
    voided
    received
    discount
    other_charges
    shipment_reference
    webapp_table_rowables {
        webapp_rows {
            webapp_table_id
            id
            data
        }
    }
    purchase_order_details {
      item_id
      id
      reference
      booked_quantity
      delivered_quantity
      unit_cost
    }
    lots(where: {active: {_eq: true}}) {
      id
      description
    }
    receptions {
        id
        received
        voided
    }
    shipments {
        shipment_id
    }
  }
}
`;
exports.getPurchaseOrderByIdNumberStringQuery = getPurchaseOrderByIdNumberStringQuery;
const getPurchaseOrderStringQuery = (id, config = {
    withLotStocks: false,
    withPayee: false,
    withReceptions: true,
}) => {
    const lotStocks = config.withLotStocks
        ? `lot_stocks {
        id
        available
        incoming
        outgoing
        agency_id
      }`
        : "";
    const payee = config.withPayee
        ? `payee {
        id
        name
        id_number
        email
        phone
        tin
        active
        payee_category_id
        payee_category {
          id
          name
        }
      }`
        : "";
    const receptions = config.withReceptions
        ? `receptions {
        id
        received
        voided
        agency_id
        entity_id
        reception_details {
          purchase_order_detail_id
          item_id
          lot_delivered_quantity
          lot_description
          lot_expire
          lot_name
        }
    }`
        : "";
    return `
query getPurchaseOrder($id: bigint) @cached {
  purchase_orders(where: {id: {_eq: ${id}}}) {
    id
    agency_id
    entity_id
    created_at
    due
    id_number
    memo
    payee_id
    transport_type
    reference
    incoterm_destination
    issue_date
    voided
    received
    discount
    total
    delivery_date
    other_charges
    shipment_reference
    consolidate_id
    ${payee}
    ${receptions}
    webapp_table_rowables {
        webapp_rows {
            id
            webapp_table_id
            data
        }
    }
    purchase_order_details {
      item_id
      id
      reference
      booked_quantity
      delivered_quantity
      unit_cost
      item {
        name
        stocks_only_integer
      }
    }
    lots(where: {active: {_eq: true}}) {
      id
      name
      description
      ${lotStocks}
    }
    shipment_purchase_orders {
        shipment_id
    }
  }
}
`;
};
exports.getPurchaseOrderStringQuery = getPurchaseOrderStringQuery;
const getShipmentsStringQuery = ({ agency_to_id, agency_from_id, suffix, voided, delivered, shipped, returned, id_number_not_null = false, id_number, id_number_not_empty = false, withMovementLots = false, withMovements = true, withPurchaseOrdersByShipmentReference = false, limit = 1000, id, wheres, memoILike, plannedShippingDateRange, plannedDeliveryDateRange, }) => {
    let conditions = [];
    if (agency_to_id) {
        if (Array.isArray(agency_to_id)) {
            conditions.push(`agency_to_id: {_in: [${agency_to_id.join(", ")}]}`);
        }
        else {
            conditions.push(`agency_to_id: {_eq: ${agency_to_id}}`);
        }
    }
    if (agency_from_id) {
        if (Array.isArray(agency_from_id)) {
            conditions.push(`agency_from_id: {_in: [${agency_from_id.join(", ")}]}`);
        }
        else {
            conditions.push(`agency_from_id: {_eq: ${agency_from_id}}`);
        }
    }
    // Merge all id_number conditions into a single object to avoid duplicate keys
    const idNumberConditions = [];
    if (suffix)
        idNumberConditions.push(`_ilike: "%${suffix}%"`);
    if (id_number)
        idNumberConditions.push(`_eq: "${id_number}"`);
    if (id_number_not_empty)
        idNumberConditions.push(`_neq: ""`);
    if (id_number_not_null)
        idNumberConditions.push(`_is_null: false`);
    if (idNumberConditions.length > 0) {
        conditions.push(`id_number: { ${idNumberConditions.join(", ")} }`);
    }
    if (id) {
        conditions.push(`id: {_eq: ${id}}`);
    }
    if (wheres) {
        conditions.push(...wheres);
    }
    if (memoILike) {
        conditions.push(`memo: {_ilike: "%${memoILike}%"}`);
    }
    if (voided !== undefined) {
        conditions.push(`voided: {_eq: ${voided}}`);
    }
    if (delivered !== undefined) {
        conditions.push(`delivered: {_eq: ${delivered}}`);
    }
    if (shipped !== undefined) {
        conditions.push(`shipped: {_eq: ${shipped}}`);
    }
    if (returned !== undefined) {
        conditions.push(`returned: {_eq: ${returned}}`);
    }
    if (plannedShippingDateRange?.startDate &&
        plannedShippingDateRange?.endDate) {
        conditions.push(`planned_shipping: {_gte: "${plannedShippingDateRange.startDate}", _lte: "${plannedShippingDateRange.endDate}"}`);
    }
    if (plannedDeliveryDateRange?.startDate &&
        plannedDeliveryDateRange?.endDate) {
        conditions.push(`planned_delivery: {_gte: "${plannedDeliveryDateRange.startDate}", _lte: "${plannedDeliveryDateRange.endDate}"}`);
    }
    const movementLots = withMovementLots
        ? `lot {
          id
          name
          description
        }`
        : "";
    const purchaseOrdersByShipmentReference = withPurchaseOrdersByShipmentReference
        ? `purchase_orders_by_shipment_reference {
          id
          id_number
          created_at
          reference
          purchase_order_details {
            item_id
            id
            reference
            booked_quantity
            delivered_quantity
            unit_cost
          }
        }`
        : "";
    const movements = withMovements
        ? `movements {
        id
        booked_quantity
        delivered_quantity
        reference
        item_id
        lot_id
        ${movementLots}
      }`
        : "";
    return `query getShipments {
    shipments(
      limit: ${limit}, 
      order_by: {id: desc}, 
      ${conditions.length > 0
        ? `where: {
        ${conditions.join(", ")}
      }`
        : ""}
    ) {
      id
      zid
      id_number
      reference
      memo
      needs_transport
      payee_id
      income
      booker_id
      agency_from_id
      agency_to_id
      transporter_id
      created_at
      planned_shipping
      planned_delivery
      delivered
      shipped
      shipped_at
      delivered_at
      returned
      returned_at
      returner_id
      ${purchaseOrdersByShipmentReference}
      ${movements}
    }
  }`;
};
exports.getShipmentsStringQuery = getShipmentsStringQuery;
/**
 * Lightweight lookup of a shipment already linked to a purchase order
 * by reference. Used to reuse an existing booking instead of creating
 * a duplicate when a previous attempt persisted the shipment but not
 * the local apiCall.
 */
const getBookingByPurchaseOrderAndReferenceStringQuery = (purchaseOrderId, reference) => {
    const escapedReference = String(reference)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"');
    return `
query getBookingByPurchaseOrderAndReference {
  purchase_orders(where: {id: {_eq: ${Number(purchaseOrderId)}}}) {
    shipment_purchase_orders(
      where: {
        shipment: {
          reference: { _eq: "${escapedReference}" }
          voided: { _eq: false }
          returned: { _eq: false }
        }
      }
      limit: 1
    ) {
      shipment {
        id
        reference
        delivered
        voided
        returned
      }
    }
  }
}
`;
};
exports.getBookingByPurchaseOrderAndReferenceStringQuery = getBookingByPurchaseOrderAndReferenceStringQuery;
/**
 * Estado del procesamiento asíncrono (lotes, envío, asiento) de las recepciones
 * de una orden de compra. Sin `@cached`: se usa para consultar mientras cambia.
 */
const getReceptionsProcessingByPurchaseOrderStringQuery = (purchase_order_id) => `
query getReceptionsProcessingByPurchaseOrder {
  receptions(where: {purchase_order_id: {_eq: ${purchase_order_id}}, voided: {_eq: false}}) {
    id
    received
    async_message
  }
}
`;
exports.getReceptionsProcessingByPurchaseOrderStringQuery = getReceptionsProcessingByPurchaseOrderStringQuery;
const getLotsByNameStringQuery = (name, entity_id) => `
query getLots {
    lots (limit: 100, order_by: {id: desc}, where: {entity_id: {_eq: ${entity_id}}, name: {_eq: "${name}"}}) {
        id
        name
        description
    }
}
`;
exports.getLotsByNameStringQuery = getLotsByNameStringQuery;
const getLotStocksByAgencyIdStringQuery = (agency_id) => `
query getLotStocksByAgencyId {
  lot_stocks (
    order_by: { id: desc },
    where: { agency_id: { _eq: ${agency_id} } }
    ){
      id
      available
      lot_id
      lot {
        id
        item_id
        expires
      }
  }
}
`;
exports.getLotStocksByAgencyIdStringQuery = getLotStocksByAgencyIdStringQuery;
const getSerialsStringQuery = (filters) => {
    const conditions = [];
    if (filters.name) {
        conditions.push(`name: {_ilike: "%${filters.name}%"}`);
    }
    if (filters.id) {
        conditions.push(`id: {_eq: ${filters.id}}`);
    }
    const whereClause = conditions.length
        ? `where: { ${conditions.join(", ")} }`
        : "";
    return `
    query getSerials {
      serials (
        order_by: { id: desc },
        ${whereClause}
      ) {
        id
        id_number
        name
        description
        item_id
        entity_id
        agency_id
        agency_future_id
        created_at
      }
    }
    `;
};
exports.getSerialsStringQuery = getSerialsStringQuery;
const getPurchaseOrdersBetweenDatesStringQuery = (startDate, endDate, config) => {
    const conditions = [];
    if (config.ids && config.ids.length > 0) {
        conditions.push(`id: { _in: [${config.ids.join(",")}] }`);
    }
    if (config.excludeVoided) {
        conditions.push("voided: { _eq: false }");
    }
    if (typeof config.paid === "boolean") {
        conditions.push(`paid: { _eq: ${config.paid} }`);
    }
    if (config.agencyId) {
        conditions.push(`agency_id: { _eq: ${config.agencyId} }`);
    }
    if (config.excludeAgencyId) {
        conditions.push(`agency_id: { _neq: ${config.excludeAgencyId} }`);
    }
    if (config.consolidateIdFilter) {
        conditions.push("consolidate_id: { _is_null: true }");
    }
    if (config.id_number) {
        conditions.push(`id_number: { _ilike: "%${config.id_number}%" }`);
    }
    if (config.shipment_reference) {
        conditions.push(`shipment_reference: { _eq: "${config.shipment_reference}" }`);
    }
    if (config.agencyNameIlike) {
        conditions.push(`agency: { name: { _ilike: "%${config.agencyNameIlike}%" } }`);
    }
    // Merge all payee conditions to avoid duplicate keys
    {
        const payeeConditions = [];
        if (config.payeeId) {
            if (config.payeeId.toString().includes(",")) {
                payeeConditions.push(`id: { _in: [${config.payeeId}] }`);
            }
            else {
                payeeConditions.push(`id: { _eq: ${config.payeeId} }`);
            }
        }
        const payeeCategoryIdConditions = [];
        const includePayeeCategoryIds = [
            ...(config.payeeCategoryId
                ? config.payeeCategoryId
                    .toString()
                    .split(",")
                    .map((id) => id.trim())
                    .filter(Boolean)
                : []),
            ...(config.payeeCategoryIds ?? []).map((id) => `${id}`),
        ];
        const uniqueIncludePayeeCategoryIds = [
            ...new Set(includePayeeCategoryIds),
        ];
        if (uniqueIncludePayeeCategoryIds.length === 1) {
            payeeCategoryIdConditions.push(`_eq: ${uniqueIncludePayeeCategoryIds[0]}`);
        }
        else if (uniqueIncludePayeeCategoryIds.length > 1) {
            payeeCategoryIdConditions.push(`_in: [${uniqueIncludePayeeCategoryIds.join(",")}]`);
        }
        if (config.excludePayeeCategoryIds &&
            config.excludePayeeCategoryIds.length > 0) {
            payeeCategoryIdConditions.push(`_nin: [${config.excludePayeeCategoryIds.join(",")}]`);
        }
        if (payeeCategoryIdConditions.length > 0) {
            payeeConditions.push(`payee_category: { id: { ${payeeCategoryIdConditions.join(", ")} } }`);
        }
        if (payeeConditions.length > 0) {
            conditions.push(`payee: { ${payeeConditions.join(", ")} }`);
        }
    }
    // Merge all purchase_order_details conditions to avoid duplicate keys
    const purchaseOrderDetailsConditions = [];
    if (config.itemId) {
        if (config.itemId.toString().includes(",")) {
            purchaseOrderDetailsConditions.push(`item_id: { _in: [${config.itemId}] }`);
        }
        else {
            purchaseOrderDetailsConditions.push(`item_id: { _eq: ${config.itemId} }`);
        }
    }
    if (purchaseOrderDetailsConditions.length > 0) {
        conditions.push(`purchase_order_details: { ${purchaseOrderDetailsConditions.join(", ")} }`);
    }
    if (config.reference) {
        if (config.reference.toString().includes(",")) {
            conditions.push(`reference: { _in: [${config.reference}] }`);
        }
        else {
            conditions.push(`reference: { _eq: "${config.reference}" }`);
        }
    }
    const lotsWhereConditions = [];
    if (config.lotItemIdExclusion) {
        lotsWhereConditions.push(`item_id: { _neq: ${config.lotItemIdExclusion} }`);
    }
    const lotStockConditions = [];
    if (config.lotStockAgencyId) {
        lotStockConditions.push(`agency_id: { _eq: ${config.lotStockAgencyId} }`);
    }
    if (config.lotStockAvailableGt != null) {
        lotStockConditions.push(`available: { _gt: ${config.lotStockAvailableGt} }`);
    }
    if (lotStockConditions.length > 0) {
        lotsWhereConditions.push(`lot_stocks: { ${lotStockConditions.join(", ")} }`);
    }
    if (lotsWhereConditions.length > 0) {
        conditions.push(`lots: { ${lotsWhereConditions.join(", ")} }`);
    }
    if (!config.id_number && !config.ids?.length && !config.skipDateFilter) {
        conditions.push(config.betweenIssueDate
            ? `issue_date: { _gte: "${startDate}", _lte: "${endDate}" }`
            : `created_at: { _gte: "${startDate}", _lte: "${endDate}"}`);
    }
    if (!!config.discountComparisonOperator && !!config.discount) {
        conditions.push(`discount: { ${config.discountComparisonOperator}: ${config.discount} }`);
    }
    if (config.tagId) {
        conditions.push(`tagging_purchase_orders: { tag_id: { _eq: ${config.tagId} } }`);
    }
    const whereClause = conditions.length
        ? `where: { ${conditions.join(", ")} }`
        : "";
    const lotStocksFragment = config.withLotStocks
        ? `
      lot_stocks {
        id
        available
        incoming
        outgoing
        agency_id
      }
    `
        : "";
    const purchaseOrderDetails = config.withPODetails
        ? `purchase_order_details {
            item_id
            id
            reference
            booked_quantity
            delivered_quantity
            unit_cost
          }`
        : "";
    const lots = config.withLots
        ? `lots (order_by: {id: desc}) {
              id
              item_id
              name
              description
              ${lotStocksFragment}
            }`
        : "";
    const webAppRows = config.withWebAppRows
        ? `webapp_table_rowables {
            webapp_rows {
                id
                webapp_table_id
                data
            }
        }`
        : "";
    const shipmentPurchase = config.withShipmentPurchaseOrders
        ? `shipment_purchase_orders {
    shipment {
      id
      zid
      id_number
      reference
      needs_transport
      payee_id
      income
      booker_id
      agency_from_id
      agency_to_id
      memo
      voided
      shipped
      delivered
      returned
      created_at
    }
  }`
        : "";
    const limitClause = typeof config.limit === "number" ? `limit: ${config.limit},` : "";
    return `
    query getPurchaseOrdersBetweenDates {
      purchase_orders (
        ${limitClause}
        order_by: { id: desc },
        ${whereClause}
      ) {
        id
        zid
        created_at
        due
        id_number
        memo
        payee_id
        issue_date
        agency_id
        discount
        other_charges
        total
        consolidate_id
        shipment_reference
        reference
        incoterm_destination
        paid
        ${purchaseOrderDetails}
        ${lots}
        ${webAppRows}
        ${shipmentPurchase}
      }
    }
  `;
};
exports.getPurchaseOrdersBetweenDatesStringQuery = getPurchaseOrdersBetweenDatesStringQuery;
const getPayeesStringQuery = (filters) => {
    const conditions = [];
    const payeeIds = [
        ...new Set((filters?.ids ?? [])
            .map((id) => Number(id))
            .filter((id) => Number.isFinite(id) && id > 0)),
    ];
    if (payeeIds.length) {
        conditions.push(`id: { _in: [${payeeIds.join(",")}] }`);
    }
    const idNumberConditions = [];
    if (filters?.id_number) {
        idNumberConditions.push(`_ilike: "%${filters.id_number}%"`);
    }
    if (filters?.id_number_not_empty) {
        idNumberConditions.push(`_neq: ""`);
    }
    if (filters?.id_number_not_null) {
        idNumberConditions.push(`_is_null: false`);
    }
    if (idNumberConditions.length) {
        conditions.push(`id_number: { ${idNumberConditions.join(", ")} }`);
    }
    if (filters?.name) {
        conditions.push(`name: { _ilike: "%${filters.name}%" }`);
    }
    if (filters?.vendor !== undefined) {
        conditions.push(`vendor: { _eq: ${filters.vendor} }`);
    }
    if (filters?.tin) {
        conditions.push(`tin: { _eq: "${filters.tin}" }`);
    }
    if (filters?.active !== undefined) {
        conditions.push(`active: { _eq: ${filters.active} }`);
    }
    const whereClause = conditions.length
        ? `where: { ${conditions.join(", ")} }`
        : "";
    const limitClause = payeeIds.length ? `limit: ${payeeIds.length},` : "";
    return `query getPayees {
            payees (
              ${limitClause}
              order_by: { id: desc },
              ${whereClause}
            ) {
                id
                id_number
                name
                tin
                vendor
                active
                address_line_1
                payee_category_id
                payee_category {
                  id
                  name
                }
            }
        }
  `;
};
exports.getPayeesStringQuery = getPayeesStringQuery;
exports.getProvidersStringQuery = `
query getProviders {
    payees (where: {vendor: {_eq: true}}) {
        id
        id_number
        name
        tin
        address_line_1
    }
}
`;
exports.getAgenciesStringQuery = `
query getAgencies {
  agencies {
    id
    name
    address_line_2
  }
}
`;
const getWebAppRowStringQuery = (id) => `
query getWebAppRow {
  webapp_rows(where: {id: {_eq: ${id}}}) {
    id
    data
    created_at
  }
}
`;
exports.getWebAppRowStringQuery = getWebAppRowStringQuery;
const GRAPHQL_NAME_RE = /^[A-Za-z_][A-Za-z0-9_]*$/;
const GRAPHQL_TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;
const serializeGraphQLLiteral = (value) => {
    if (value === null) {
        return "null";
    }
    if (typeof value === "boolean") {
        return value ? "true" : "false";
    }
    if (typeof value === "number") {
        if (!Number.isFinite(value)) {
            throw new Error("Invalid numeric GraphQL literal");
        }
        return String(value);
    }
    return JSON.stringify(value);
};
const buildDataContainsClause = (key, value) => {
    if (!GRAPHQL_NAME_RE.test(key)) {
        throw new Error(`Invalid webapp row data filter key: ${key}`);
    }
    return `{ data: { _contains: { ${key}: ${serializeGraphQLLiteral(value)} } } }`;
};
const expandJsonbContainsValue = (value) => {
    if (typeof value === "number" && Number.isFinite(value)) {
        return [value, String(value)];
    }
    if (typeof value === "string" && value !== "" && Number.isFinite(Number(value))) {
        return [Number(value), value];
    }
    return [value];
};
const uniqueJsonbContainsValues = (values) => {
    const seen = new Set();
    const unique = [];
    for (const value of values) {
        const identity = `${typeof value}:${String(value)}`;
        if (seen.has(identity)) {
            continue;
        }
        seen.add(identity);
        unique.push(value);
    }
    return unique;
};
const buildDataFilterAndClauses = (data) => {
    if (!data) {
        return [];
    }
    const andParts = [];
    for (const [key, raw] of Object.entries(data)) {
        if (raw === undefined) {
            continue;
        }
        const values = uniqueJsonbContainsValues((Array.isArray(raw) ? raw : [raw]).flatMap(expandJsonbContainsValue));
        if (values.length === 0) {
            continue;
        }
        const orParts = values.map((value) => buildDataContainsClause(key, value));
        if (orParts.length === 1) {
            andParts.push(orParts[0]);
        }
        else {
            andParts.push(`{ _or: [${orParts.join(", ")}] }`);
        }
    }
    return andParts;
};
const serializeGraphQLTimestamp = (value, bound) => {
    if (!GRAPHQL_TIMESTAMP_RE.test(value)) {
        throw new Error(`Invalid webapp row created_at ${bound}: ${value}`);
    }
    return JSON.stringify(value);
};
const buildCreatedAtClause = (createdAt) => {
    if (!createdAt) {
        return "";
    }
    const bounds = [];
    if (createdAt.gte) {
        bounds.push(`_gte: ${serializeGraphQLTimestamp(createdAt.gte, "gte")}`);
    }
    if (createdAt.lte) {
        bounds.push(`_lte: ${serializeGraphQLTimestamp(createdAt.lte, "lte")}`);
    }
    if (createdAt.lt) {
        bounds.push(`_lt: ${serializeGraphQLTimestamp(createdAt.lt, "lt")}`);
    }
    return bounds.length ? `created_at: { ${bounds.join(", ")} }` : "";
};
const requirePositiveInt = (value, label) => {
    const n = Number(value);
    if (!Number.isInteger(n) || n <= 0) {
        throw new Error(`Invalid ${label}`);
    }
    return n;
};
const getWebAppTableByIdStringQuery = (id) => {
    const tableId = requirePositiveInt(id, "webapp table id");
    return `
query getWebAppTableById {
  webapp_tables(where: {id: {_eq: ${tableId}}}) {
    id
    zid
    entity_id
    name
    structure
    creator_id
    updater_id
    created_at
    updated_at
  }
}
`;
};
exports.getWebAppTableByIdStringQuery = getWebAppTableByIdStringQuery;
const getWebAppRowsByWebAppTableIdStringQuery = (webapp_table_id, options) => {
    const { limit, data, createdAt, idLt } = options ?? {};
    const tableId = Number(webapp_table_id);
    const conditions = [];
    if (tableId) {
        conditions.push(`webapp_table_id: {_eq: ${tableId}}`);
    }
    if (idLt != null) {
        conditions.push(`id: {_lt: ${requirePositiveInt(idLt, "idLt")}}`);
    }
    const createdAtClause = buildCreatedAtClause(createdAt);
    if (createdAtClause) {
        conditions.push(createdAtClause);
    }
    const dataAnd = buildDataFilterAndClauses(data);
    if (dataAnd.length > 0) {
        conditions.push(`_and: [${dataAnd.join(", ")}]`);
    }
    const whereClause = conditions.length
        ? `where: { ${conditions.join(", ")} }`
        : "";
    const limitClause = limit ? `limit: ${Number(limit)}` : "";
    const orderByClause = `order_by: { id: desc }`;
    return `
    query getWebAppRowsByWebAppTableId {
      webapp_rows (${[whereClause, orderByClause, limitClause]
        .filter(Boolean)
        .join(", ")}) {
        id
        data
        created_at
      }
    }
`;
};
exports.getWebAppRowsByWebAppTableIdStringQuery = getWebAppRowsByWebAppTableIdStringQuery;
const getPayeeCategoryByIdStringQuery = (id) => `
query getPayeeCategoryById {
  payee_categories (where: {id: {_eq: ${id} }}) {
      payees (order_by: { id: desc }) { 
          id
          name
          id_number
          email
          phone
          tin
          active
          address_line_1
          vendor
      }
  }
}
`;
exports.getPayeeCategoryByIdStringQuery = getPayeeCategoryByIdStringQuery;
const getPayeeCategoriesByNotesMatchStringQuery = (match) => `
query getPayeeCategoriesByNotesMatch {
  payee_categories(where: {notes: {_ilike: "%${match}%" }}) {
    id
    name
    notes
    payees_count
    price_list_id
    price_list {
      id
      name
    }
    payees(order_by: {id: desc}) {
      id
      name
      id_number
      email
      phone
      tin
      active
      payee_category_id
      allowed_payment_terms {
        payment_term_id
      }
    }
  }
}
`;
exports.getPayeeCategoriesByNotesMatchStringQuery = getPayeeCategoriesByNotesMatchStringQuery;
exports.getPayeeCategoriesStringQuery = `
query getPayeeCategories {
  payee_categories {
    id
    name
    notes
    payees_count
    price_list_id
  }
}
`;
exports.getProviderCategoriesStringQuery = `
query getProviderCategories {
  payee_categories (where: {vendor: {_eq: true}}) {
    id
    name
    notes
    payees_count
    price_list_id
  }
}
`;
exports.getClientCategoriesStringQuery = `
query getClientCategories {
  payee_categories (where: {vendor: {_eq: false}}) {
    id
    name
    notes
    payees_count
    price_list_id
  }
}
`;
const getPayeeByIdStringQuery = (id) => `
query getPayeeById {
  payees (where: {id: {_eq: ${id} }}) {
    id
    name
    id_number
    email
    phone
    tin
    active
    address_line_1
    payee_category_id
    payee_category {
      id
      name
    }
  }
}
`;
exports.getPayeeByIdStringQuery = getPayeeByIdStringQuery;
const getSuperCategoryByIdStringQuery = (id) => `
query getSuperCategoryById {
  item_super_categories (where: {id: {_eq: ${id} }}) {
    item_categories {
        id
        name
        notes
        items_count
    }
  }
}
`;
exports.getSuperCategoryByIdStringQuery = getSuperCategoryByIdStringQuery;
const getItemCategoryByIdStringQuery = (id) => `
query getItemCategoryById {
  item_categories (where: {id: {_eq: ${id} }}) {
        id
        name
        notes
        items_count
  }
}
`;
exports.getItemCategoryByIdStringQuery = getItemCategoryByIdStringQuery;
const getItemsByCategoryStringQuery = (id) => `
query getItemsByCategory {
  item_categories (where: {id: {_eq: ${id} }}) {
        items (where: {active: {_eq: true }}, order_by: {reorder_point: asc}) {
            id
            name
            stocks_only_integer
            code
            product_type
            reorder_point
        }
  }
}
`;
exports.getItemsByCategoryStringQuery = getItemsByCategoryStringQuery;
exports.getItemsStringQuery = `
query getItems {
  items (where: {active: {_eq: true }}) {
        id
        name
        code
        reorder_point
    }
}
`;
const getItemsBySuperCategoryStringQuery = (id, agency_id) => `
query getItemsBySuperCategory {
  item_super_categories (where: {id: {_eq: ${id} }}, order_by: {id: desc}) {
      item_categories {
        items (where: {active: {_eq: true }}) {
            id
            name
            stocks_only_integer
            code
            item_category_id
            measurement_unit
            description
            product_type
            reorder_point
            stocks(where: {agency_id: {_eq: ${agency_id}}}, order_by: {id: desc}) {
              available
              id
              incoming
              outgoing
            }
        }
  }
  }
}
`;
exports.getItemsBySuperCategoryStringQuery = getItemsBySuperCategoryStringQuery;
const getConsolidatesBetweenDatesStringQuery = (startDate, endDate) => `
query getConsolidatesBetweenDates {
  consolidates (order_by: {id: desc}, where: {created_at: {_gte: "${startDate}", _lte: "${endDate}"}}) {
      id
      id_number
      created_at
      name
      purchase_orders {
          id
          due
      }
  }
}
`;
exports.getConsolidatesBetweenDatesStringQuery = getConsolidatesBetweenDatesStringQuery;
const getEmployeeProfileStringQuery = (id) => `
query getEmployeeProfile {
  employees(where: {id: {_eq: ${id}}}) {
    agency_id
    email
    entity_id
    id
    name
    user_id
    seller
    active
    accountant
    inventory_controller
    buyer
    support_agent
    position
  }
}
`;
exports.getEmployeeProfileStringQuery = getEmployeeProfileStringQuery;
const getEmployeesStringQuery = (filters) => {
    const conditions = [];
    if (filters?.id) {
        conditions.push(`id: {_eq: ${filters.id}}`);
    }
    const whereClause = conditions.length
        ? `where: { ${conditions.join(", ")} },`
        : "";
    return `
query getEmployees {
    employees (${whereClause} order_by: {id: desc}) {
      name
      id
      user_id
      email
      seller
      accountant
      buyer
      support_agent
      inventory_controller
      active
      position
    }
  }
  `;
};
exports.getEmployeesStringQuery = getEmployeesStringQuery;
const getEmployeesByAgencyIdStringQuery = (id) => `
query getEmployeesByAgencyId {
  employees(where: {agency_id: {_eq: ${id}}}) {
    name
    id
    user_id
    email
    seller
    active
    accountant
    inventory_controller
    buyer
    support_agent
    position
  }
}
`;
exports.getEmployeesByAgencyIdStringQuery = getEmployeesByAgencyIdStringQuery;
const getBundlesByItemCategoryIdStringQuery = (id) => `
query getBundlesByItemCategoryId {
  bundles(where: {active: {_eq: true}, item_category_id: {_eq: ${id}}}) {
    id
    code
    description
    name
    updated_at
    image5
    bundle_details_count
    bundle_details {
      id
      item_id
      quantity
    }
  }
}
`;
exports.getBundlesByItemCategoryIdStringQuery = getBundlesByItemCategoryIdStringQuery;
const getBundleByNameStringQuery = (name) => `
query getBundleByName {
  bundles (where: {name: {_eq: "${name}" }}) {
    id
  }
}
`;
exports.getBundleByNameStringQuery = getBundleByNameStringQuery;
const getItemByNameStringQuery = (name) => `
query getItemByName {
  items (where: {active: {_eq: true }, name: {_eq: "${name}" }}) {
      id
      name
      stocks_only_integer
      code
      product_type
      reorder_point
  }
}
`;
exports.getItemByNameStringQuery = getItemByNameStringQuery;
const getAllFormsStringQuery = (config = { withSubmissions: false }) => `
query getAllForms {
  settings_forms (
      order_by: {zid: desc, version: desc}
    ) {
      id
      zid
      name
      description
      version
      active
      ${config.withSubmissions
    ? `settings_form_submissions {
                id
                zid
                reference
                created_at
                version
                id_number
                user_id
                settings_form_submission_values {
                  id
                  form_field_id
                  value
                  settings_form_field {
                    id
                    name
                    print_var_name
                    field_type
                    settings_form_field_options {
                        id
                        label
                        position
                        value
                    }
                  }
                }
              }`
    : ""}
      settings_form_fields (order_by: {position: asc}) {
        id
        name
        field_type
        hint
        required
        default_value
        position
        print_var_name
        form_id
        settings_form_field_options {
            id
            label
            position
            value
        }
      }
  }
}
`;
exports.getAllFormsStringQuery = getAllFormsStringQuery;
const getFormByNameStringQuery = (name) => `
query getFormByName {
  settings_forms (
      where: {name: {_eq: "${name}" }},
      order_by: {zid: desc, version: desc}
    ) {
      id
      zid
      name
      description
      version
      active
      settings_form_fields (order_by: {position: asc}) {
        id
        name
        field_type
        hint
        required
        default_value
        position
        print_var_name
        form_id
        settings_form_field_options {
            id
            label
            position
            value
        }
      }
  }
}
`;
exports.getFormByNameStringQuery = getFormByNameStringQuery;
exports.getFormsStringQuery = `
query getForms {
  settings_forms (
      order_by: {zid: desc, version: desc}
    ) {
      id
      zid
      name
      description
      version
      active
      settings_form_fields (order_by: {position: asc}) {
        id
        name
        field_type
        hint
        required
        default_value
        position
        print_var_name
        form_id
        settings_form_field_options {
            id
            label
            position
            value
        }
      }
  }
}
`;
const getFormsByDocumentTypeStringQuery = (document_type, filters = {}) => `
query getFormsByDocumentType {
  settings_forms (
      where: {
        ${filters?.formZid ? `zid: {_eq: ${filters?.formZid}},` : ""}
        document_type: {_eq: "${document_type}"}
      },
      order_by: {zid: desc, version: desc}
    ) {
      id
      zid
      name
      description
      version
      active
      settings_form_fields (order_by: {position: asc}) {
        id
        name
        field_type
        hint
        required
        default_value
        position
        print_var_name
        form_id
        settings_form_field_table_headers {
          id
          name
          cell_type
          position
        }
        settings_form_field_options {
            id
            label
            position
            value
        }
      }
  }
}
`;
exports.getFormsByDocumentTypeStringQuery = getFormsByDocumentTypeStringQuery;
const getMyCaseFormSubmissionsStringQuery = (responsible_id, filters = {}) => `
query getMyCaseFormSubmissions {
  submission_cases (
    limit: 500,
    where: {
      settings_form_submission: {
          ${filters?.formZid
    ? `settings_form: {zid: {_eq: ${filters?.formZid}}},`
    : ""}
        voided: {_eq: false}
      },
      case: {
          ${filters?.caseId ? `id: {_eq: ${filters?.caseId}},` : ""}
        responsible_id: {_eq: ${responsible_id}}
      }
    },
    order_by: {id: desc})
    {
    id
    case_id
    form_submission_id
    case {
      id
      id_number
      reference
      date
      symptom
      solution
      memo
      client {
        name
        address_line_1
      }
    }
    settings_form_submission {
      id
      zid
      reference
      created_at
      version
      id_number
      user_id
      settings_form_submission_values {
        id
        form_field_id
        value
        settings_form_field {
          id
          name
          print_var_name
          field_type
          settings_form_field_options {
              id
              label
              position
              value
          }
        }
      }
      settings_form {
        id
        name
        zid
        description
        created_at
        version
      }
    }
  }
}
`;
exports.getMyCaseFormSubmissionsStringQuery = getMyCaseFormSubmissionsStringQuery;
const getFormSubmissionByIdStringQuery = (formId) => `
query getFormSubmissionById {
  settings_form_submissions (where: {id: { _eq: ${formId} }}) {
      id
      zid
      reference
      created_at
      version
      id_number
      settings_form {
        id
        name
        description
      }
      settings_form_submission_values {
        id
        form_field_id
        value
        settings_form_field {
          id
          name
          print_var_name
          field_type
          settings_form_field_options {
              id
              label
              position
              value
          }
        }
      }
  }
}
`;
exports.getFormSubmissionByIdStringQuery = getFormSubmissionByIdStringQuery;
const getInvoiceFormSubmissionsByAgencyIdStringQuery = (agency_id, filters) => {
    return `
query getInvoiceFormSubmissionsByAgencyId {
  submission_invoices(
    where: {
      settings_form_submission: {
        ${filters?.formZid
        ? `settings_form: {zid: {_eq: ${filters?.formZid}}},`
        : ""}
        ${filters?.some_field_value
        ? `settings_form_submission_values: {
                  value: { _eq: "${filters?.some_field_value}" }
                },`
        : ""}
        voided: {_eq: false}
      },
      ${
    // We need to add 6 hours to the start and end date because the invoice date is in UTC and the database is in UTC+6
    filters?.startDate?.length && filters?.endDate?.length
        ? `created_at: { _gte: "${filters?.startDate}T06:00:00", _lte: "${filters?.endDate}T06:00:00" },`
        : ""}
      invoice: {
        agency_id: {_eq: ${agency_id}},
        ${filters?.seller_id ? `seller_id: {_eq: ${filters?.seller_id} },` : ""}
        ${filters?.payee_id_number_search
        ? `payee: { 
                id_number: { _ilike: "%${filters?.payee_id_number_search}%"} 
              },`
        : ""}
        ${filters?.item_ids?.length || filters?.bundle_ids?.length
        ? `invoice_details: {${[
            filters?.item_ids?.length
                ? `item_id: {_in: [${filters?.item_ids?.join(",")}]}`
                : "",
            filters?.bundle_ids?.length
                ? `bundle_id: {_in: [${filters?.bundle_ids?.join(",")}]}`
                : "",
        ]
            .filter(Boolean)
            .join(", ")}}`
        : ""}
        voided: {_eq: false}
      }
    },
    order_by: {id: desc}
    )
    {
      id
      invoice_id
      form_submission_id
      created_at
      invoice {
        id_number
        date
        currency_id
        order_number
        seller_id
        payee_id
        payee {
          id_number
          name
        }
      }
      settings_form_submission {
        id
        zid
        reference
        created_at
        version
        id_number
        settings_form_submission_values {
          id
          form_field_id
          value
          settings_form_field {
            id
            name
            print_var_name
            settings_form_field_options {
                id
                label
                position
                value
            }
          }
        }
        settings_form {
          id
          name
          zid
          description
          created_at
          version
        }
      }
    }
  }
`;
};
exports.getInvoiceFormSubmissionsByAgencyIdStringQuery = getInvoiceFormSubmissionsByAgencyIdStringQuery;
const getLastInvoiceFormSubmissionStringQuery = (filters = {}) => `
query getLastInvoiceFormSubmission {
  submission_invoices(
      where: {
        settings_form_submission: {
          ${filters?.formZid
    ? `settings_form: {zid: {_eq: ${filters?.formZid}}},`
    : ""}
          voided: {_eq: false}
        }
      },
        order_by: {id: desc},
        limit: 1
    ) {
    settings_form_submission {
      id
      id_number
    }
  }
}
`;
exports.getLastInvoiceFormSubmissionStringQuery = getLastInvoiceFormSubmissionStringQuery;
const getCaseFormSubmissionsByCaseIdStringQuery = (case_id, filters = {}) => `
query getCaseFormSubmissionsByCaseId {
  submission_cases(
      where: {
        case_id: {_eq: ${case_id}},
        settings_form_submission: {
          ${filters?.formZid
    ? `settings_form: {zid: {_eq: ${filters?.formZid}}},`
    : ""}
          voided: {_eq: false}
        }
      },
        order_by: {id: desc}
    ) {
    id
    case_id
    form_submission_id
    created_at
    settings_form_submission {
      id
      zid
      reference
      created_at
      version
      id_number
      settings_form_submission_values {
        id
        form_field_id
        value
        settings_form_field {
          id
          name
          print_var_name
          field_type
          settings_form_field_options {
              id
              label
              position
              value
          }
        }
      }
      settings_form {
        id
        name
        zid
        description
        created_at
        version
      }
    }
  }
}
`;
exports.getCaseFormSubmissionsByCaseIdStringQuery = getCaseFormSubmissionsByCaseIdStringQuery;
const getInvoiceFormSubmissionsByInvoiceIdStringQuery = (invoice_id, filters = {}) => `
query getInvoiceFormSubmissionsByInvoiceId {
  submission_invoices(
      where: {
        invoice_id: {_eq: ${invoice_id}},
        settings_form_submission: {
          ${filters?.formZid
    ? `settings_form: {zid: {_eq: ${filters?.formZid}}},`
    : ""}
          voided: {_eq: false}
        }
      },
        order_by: {id: desc}
    ) {
    id
    invoice_id
    form_submission_id
    created_at
    settings_form_submission {
      id
      zid
      reference
      created_at
      version
      id_number
      settings_form_submission_values {
        id
        form_field_id
        value
        settings_form_field {
          id
          name
          print_var_name
          field_type
          settings_form_field_options {
              id
              label
              position
              value
          }
        }
      }
      settings_form {
        id
        name
        zid
        description
        created_at
        version
      }
    }
  }
}
`;
exports.getInvoiceFormSubmissionsByInvoiceIdStringQuery = getInvoiceFormSubmissionsByInvoiceIdStringQuery;
exports.getCurrenciesStringQuery = `
query getCurrencies {
  currencies {
    id
    name
    prefix
    code
    country
    plural_name
  }
}
`;
const getSuggestedPricesStringQuery = (config = {
    notNullPriceList: false,
    withItems: false,
    withItemCategories: false,
    onlyCurrent: false,
}) => {
    const conditions = [];
    if (config.item_super_category_id) {
        conditions.push(`item: { item_category: { item_super_category_id: { _eq: ${config.item_super_category_id} } } }`);
    }
    if (config.onlyCurrent) {
        conditions.push("current: { _eq: true }");
    }
    if (config.notNullPriceList) {
        conditions.push("price_list_id: { _is_null: false }");
    }
    const whereClause = conditions.length
        ? `where: { ${conditions.join(", ")} }`
        : "";
    const itemCategories = config?.withItemCategories
        ? `item_category {
          id
          name
          notes
          items_count
      }
    `
        : "";
    const items = config?.withItems
        ? `item {
        id
        name
        stocks_only_integer
        code
        product_type
        ${itemCategories}
    }`
        : "";
    return `query getSuggestedPrices {
    suggested_prices (${whereClause}) {
      id
      current
      currency_id
      amount
      bundle_id
      item_id
      notes
      price_list_id
      flexible_price
      price_list {
        payee_categories {
          id
        }
      }
      ${items}
    }
  }
`;
};
exports.getSuggestedPricesStringQuery = getSuggestedPricesStringQuery;
const getPaymentTermsStringQuery = (config = {
    includeAllowedDiscounts: false,
    includeAllowedPaymentTerms: false,
    onlyActives: true,
}) => {
    const conditions = [];
    if (config.onlyActives) {
        conditions.push(`active: { _eq: true}`);
    }
    const whereClause = conditions.length
        ? `where: { ${conditions.join(", ")} }`
        : "";
    const allowedDiscounts = config.includeAllowedDiscounts
        ? `allowed_discounts {
        discount {
          id
          name
          percent
          amount
        }
      }`
        : "";
    const allowedPaymentTerms = config.includeAllowedPaymentTerms
        ? `allowed_payment_terms {
        payment_term_id
      }`
        : "";
    return `query getPaymentTerms {
    payment_terms (
      ${whereClause}
    ) {
      active
      id
      memo
      name
      ${allowedDiscounts}
      ${allowedPaymentTerms}
    }
  }
`;
};
exports.getPaymentTermsStringQuery = getPaymentTermsStringQuery;
const getPaymentMethodsStringQuery = (config) => {
    const conditions = [];
    if (config.onlyActives) {
        conditions.push(`active: { _eq: true}`);
    }
    const whereClause = conditions.length
        ? `where: { ${conditions.join(", ")} }`
        : "";
    return `query getPaymentMethods {
    payment_methods (
        order_by: { id: desc },
        ${whereClause}
      ) {
      id
      active
      name
      avoid_overpay_showing_change
    }
}
`;
};
exports.getPaymentMethodsStringQuery = getPaymentMethodsStringQuery;
const getPaymentTermByIdStringQuery = (id) => `
query getPaymentTermById {
  payment_terms (where: {id: {_eq: ${id} }}) {
    active
    id
    memo
    name
    account_from_id
    account_to_id
    allowed_payment_terms {
      payee_category_id
    }
  }
}
`;
exports.getPaymentTermByIdStringQuery = getPaymentTermByIdStringQuery;
const getPaymentByIdStringQuery = (id) => {
    const paymentId = requirePositiveInt(id, "payment id");
    return `
query getPaymentById {
  payments(where: { id: { _eq: ${paymentId} } }, limit: 1) {
    id
    zid
    id_number
    draft
    payee_id
    date
    agency_id
    payment_method_id
    reference
    charger_id
    receipt
    amount
    voided
    memo
    created_at
    updated_at
    creator_id
    entity_id
    payment_details_count
    confirmed_at
    confirmer_id
    pos
    draft_number
    voider_id
    exchange_rate
    currency_id
    voided_at
    payment_details {
      id
      payment_id
      invoice_id
      credit_note_id
      amount
      reference
      created_at
      updated_at
      entity_id
      contract_id
      contract_recurrence
    }
  }
}
`;
};
exports.getPaymentByIdStringQuery = getPaymentByIdStringQuery;
const getInvoicesStringQuery = (options) => {
    const conditions = [];
    const rawLimit = options?.limit != null ? Number(options.limit) : 500;
    const limit = Number.isInteger(rawLimit) && rawLimit > 0 ? rawLimit : 500;
    if (options?.payeeIds?.length) {
        const ids = options.payeeIds.map((id) => requirePositiveInt(id, "payee id"));
        conditions.push(`payee_id: { _in: [${ids.join(", ")}] }`);
    }
    if (options?.voided !== undefined) {
        conditions.push(`voided: { _eq: ${Boolean(options.voided)} }`);
    }
    if (options?.paid !== undefined) {
        conditions.push(`paid: { _eq: ${Boolean(options.paid)} }`);
    }
    if (options?.issued !== undefined) {
        conditions.push(`issued: { _eq: ${Boolean(options.issued)} }`);
    }
    if (options?.lastId != null) {
        const lastId = Number(options.lastId);
        if (!Number.isInteger(lastId) || lastId < 0) {
            throw new Error("Invalid lastId");
        }
        conditions.push(`id: { _gt: ${lastId} }`);
    }
    const whereClause = conditions.length
        ? `where: { ${conditions.join(", ")} }`
        : "";
    return `
query getInvoices {
  invoices(
    ${[whereClause, "order_by: { id: asc }", `limit: ${limit}`]
        .filter(Boolean)
        .join(", ")}
  ) {
    id
    payee_id
    due
  }
}
`;
};
exports.getInvoicesStringQuery = getInvoicesStringQuery;
const getInvoicesByAgencyIdStringQuery = (id, filters) => `
query getInvoicesByAgencyId {
  invoices(
    limit: 1000, 
    where: {
      agency_id: {_eq: ${id}}, 
      voided: {_eq: false}
      ${filters?.invoice_id ? `, id: {_eq: ${filters?.invoice_id}}` : ""}
      ${filters?.tag_id
    ? `, tagging_invoices: { tag_id: {_eq: ${filters?.tag_id}}}`
    : ""}
  }, order_by: {id: desc}) {
    id
    zid
    id_number
    currency_id
    date
    payee_id
    total
    subtotal
    seller_id
    order_number
    memo
    issued
    invoice_number
    id_number
    payment_term_id
    reference
    submission_invoices {
      id
      settings_form_submission {
        zid
        voided
        settings_form {
          id
          zid
        }
      }
    }
    invoice_details {
      bundle_id
      id
      item_bundle_name
      item_bundle_description
      item_id
      price
      quantity
      unit_price
    }
    payee {
      name
      tin
      payee_category_id
    }
  }
}
`;
exports.getInvoicesByAgencyIdStringQuery = getInvoicesByAgencyIdStringQuery;
const getCasesStringQuery = (filters, includes) => {
    const conditions = [];
    if (filters?.id) {
        conditions.push(`id: {_eq: ${filters.id}}`);
    }
    if (filters?.responsible_id) {
        conditions.push(`responsible_id: {_eq: ${filters.responsible_id}}`);
    }
    if (filters?.client_id) {
        conditions.push(`client_id: {_eq: ${filters.client_id}}`);
    }
    if (filters?.closed !== undefined) {
        conditions.push(`closed: {_eq: ${filters.closed}}`);
    }
    if (filters?.tag_id) {
        conditions.push(`tagging_cases: {tag_id: {_eq: ${filters.tag_id}}}`);
    }
    const whereClause = conditions.length
        ? `where: { ${conditions.join(", ")} },`
        : "";
    const joins = [];
    if (includes?.includeSerial) {
        joins.push(`
      serial {                 
        id
        id_number
        name
        description
        item_id
        entity_id
        agency_id
        agency_future_id
        created_at
      }`);
    }
    if (includes?.includeResponsible) {
        joins.push(`
      responsible {
        id
        name]
      }`);
    }
    if (includes?.includeSeller) {
        joins.push(`
      seller {
        id
        name
      }`);
    }
    return `query getCases {
    cases (${whereClause} order_by: {id: desc}, limit: ${filters?.limit || 1000}) 
      {
        id
        id_number
        serial_id
        critical
        reference
        date
        closing_expected_at
        contact_method_id
        symptom
        solution
        memo
        closed
        closed_at
        seller_id
        closer_id
        client_id
        warranty
        courtesy
        total
        responsible_id
        ${joins?.join("\n") || ""}
        client {
          name
          tin
          email
          phone
          address_line_1
        }
        case_invoices {
          invoice {
            id
            paid
          }
        }
        case_supplies {
          id
          item_id
          quantity
          unit_price
          price
          serial_id
        }
        submission_cases {
          id
          settings_form_submission {
            zid
            voided
            settings_form {
              id
              zid
            }
          }
        }
    }
  }
`;
};
exports.getCasesStringQuery = getCasesStringQuery;
exports.getPrintTemplatesStringQuery = `
query getPrintTemplates {
    print_templates {
        id
        name
    }
}
`;
/** Plantillas activas de una operación de impresión. */
const getActivePrintTemplatesByOperationStringQuery = (operationId) => `
query getActivePrintTemplatesByOperation {
    print_templates(
        where: { operation_id: { _eq: ${Number(operationId)} }, active: { _eq: true } }
        order_by: { name: asc }
    ) {
        id
        name
    }
}
`;
exports.getActivePrintTemplatesByOperationStringQuery = getActivePrintTemplatesByOperationStringQuery;
const getProductionWorkOrderStringQuery = (config) => {
    const conditions = [`id: { _eq: ${config.id} }`];
    if (config.closed !== undefined) {
        conditions.push(`closed: { _eq: ${config.closed} }`);
    }
    if (config.voided !== undefined) {
        conditions.push(`voided: { _eq: ${config.voided} }`);
    }
    return `query getProductionWorkOrder {
  production_work_orders(where: { ${conditions.join(", ")} }) {
    id
    zid
    id_number
    agency_id
    reference
    order_date
    needs_delivery
    closed
    voided
    closed_at
    assigned_invoice_id
    assigned_agency_id
    assigned_lot_id
    assigned_serial_id
    responsible_id
    tag_id
    memo
    production_work_order_details {
      id
      work_order_id
      item_id
      bundle_id
      lot_id
      serial_id
      cost_center_id
      booked_quantity
      delivered_quantity
      reference
      average_cost
    }
  }
}`;
};
exports.getProductionWorkOrderStringQuery = getProductionWorkOrderStringQuery;
const getPurchaseOrdersByReferenceStringQuery = (reference) => {
    const safe = String(reference).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    return `
query getPurchaseOrdersByReference {
  purchase_orders(where: { reference: { _eq: "${safe}" } }) {
    id
    id_number
    reference
  }
}
`;
};
exports.getPurchaseOrdersByReferenceStringQuery = getPurchaseOrdersByReferenceStringQuery;
const getPurchaseOrdersByIdsStringQuery = (purchaseOrderIds) => {
    const ids = [
        ...new Set(purchaseOrderIds
            .map((id) => Number(id))
            .filter((id) => Number.isFinite(id) && id > 0)),
    ];
    const inList = ids.length ? ids.join(",") : "0";
    const limit = Math.max(ids.length, 1);
    return `
query getPurchaseOrdersByIds {
  purchase_orders(
    where: { id: { _in: [${inList}] } }
    limit: ${limit}
  ) {
    id
    id_number
    authorized
    voided
    total
    due
    discount
    memo
    agency_id
    issue_date
    transport_type
    payee_id
    purchase_order_details {
      item_id
      booked_quantity
      delivered_quantity
      unit_cost
      item {
        name
        stocks_only_integer
      }
    }
  }
}
`;
};
exports.getPurchaseOrdersByIdsStringQuery = getPurchaseOrdersByIdsStringQuery;
const getDischargeDetailsByPurchaseOrderIdsStringQuery = (purchaseOrderIds) => {
    const ids = purchaseOrderIds
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id) && id > 0);
    const inList = ids.length ? ids.join(",") : "0";
    const limit = Math.max(ids.length * 50, 100);
    return `
query getDischargeDetailsByPurchaseOrderIds {
  discharge_details(
    where: { purchase_order_id: { _in: [${inList}] } }
    limit: ${limit}
  ) {
    id
    amount
    exchange_amount
    purchase_order_id
    discharge_id
    discharge {
      id
      date
      memo
      reference
      voided
      draft
      amount
    }
  }
}
`;
};
exports.getDischargeDetailsByPurchaseOrderIdsStringQuery = getDischargeDetailsByPurchaseOrderIdsStringQuery;
/**
 * Métodos de egreso de la entidad seleccionada. `purchases/discharges` usa
 * uno por descargo, y el nombre lo elige cada app.
 */
exports.getDischargeMethodsStringQuery = `
query getDischargeMethods {
  discharge_methods(where: { active: { _eq: true } }, order_by: { id: asc }) {
    id
    name
    account_id
    active
  }
}
`;
/** Un descargo por su referencia, para detectar duplicados antes de crear. */
exports.getDischargesByReceiptsQuery = `
query GetDischargesByReceipts($receipts: [String!]!) {
  discharges(where: { receipt: { _in: $receipts }, voided: { _eq: false } }) {
    id
    receipt
    reference
  }
}
`;
const getDischargesByReferenceStringQuery = (reference) => `
query getDischargesByReference {
  discharges(
    where: { reference: { _eq: ${JSON.stringify(reference)} }, voided: { _eq: false } }
    limit: 1
  ) {
    id
    reference
    amount
  }
}
`;
exports.getDischargesByReferenceStringQuery = getDischargesByReferenceStringQuery;
const getDischargeByIdStringQuery = (id) => {
    const dischargeId = requirePositiveInt(Number(id), "discharge id");
    return `
query getDischargeById {
  discharges(where: { id: { _eq: ${dischargeId} } }, limit: 1) {
    id
    receipt
    reference
    memo
  }
}
`;
};
exports.getDischargeByIdStringQuery = getDischargeByIdStringQuery;
/** Items de la entidad seleccionada por código exacto. */
const getItemByCodeStringQuery = (code) => `
query getItemByCode {
  items(where: { code: { _eq: ${JSON.stringify(code)} } }, limit: 1) {
    id
    code
    name
  }
}
`;
exports.getItemByCodeStringQuery = getItemByCodeStringQuery;
/**
 * OCs de uno o más consolidados, con el item facturado en cada línea.
 * Una OC de 4 Pinos lleva un solo producto repetido en sus pesadas.
 */
const getPurchaseOrdersByConsolidateIdsStringQuery = (consolidateIds) => {
    const ids = consolidateIds
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id) && id > 0);
    const inList = ids.length ? ids.join(",") : "0";
    return `
query getPurchaseOrdersByConsolidateIds {
  purchase_orders(
    where: { consolidate_id: { _in: [${inList}] } }
    order_by: { id: asc }
  ) {
    id
    id_number
    total
    due
    issue_date
    payee_id
    voided
    consolidate_id
    discount
    memo
    purchase_order_details {
      item_id
      booked_quantity
      unit_cost
      reference
      item {
        id
        name
      }
    }
  }
}
`;
};
exports.getPurchaseOrdersByConsolidateIdsStringQuery = getPurchaseOrdersByConsolidateIdsStringQuery;
/** Tags de la entidad seleccionada, por nombre exacto. */
const getTagByNameStringQuery = (name) => `
query getTagByName {
  tags(where: { name: { _eq: ${JSON.stringify(name)} } }, limit: 1) {
    id
    name
    description
    active
  }
}
`;
exports.getTagByNameStringQuery = getTagByNameStringQuery;
const positiveIdList = (ids) => {
    const valid = ids
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id) && id > 0);
    return valid.length ? valid.join(",") : "0";
};
/** Consolidados con su partida, sus OCs y las recepciones vigentes de cada una. */
const getConsolidateAccountingStatesStringQuery = (consolidateIds) => `
query getConsolidateAccountingStates {
  consolidates(where: { id: { _in: [${positiveIdList(consolidateIds)}] } }) {
    id
    name
    created_at
    electronic_tax_document
    entry_consolidates {
      entry_id
    }
    purchase_orders {
      id
      total
      receptions(where: { voided: { _eq: false }, received: { _eq: true } }) {
        id
      }
    }
  }
}
`;
exports.getConsolidateAccountingStatesStringQuery = getConsolidateAccountingStatesStringQuery;
const getEntriesByReceptionIdsStringQuery = (receptionIds) => `
query getEntriesByReceptionIds {
  entries(where: { reception_id: { _in: [${positiveIdList(receptionIds)}] } }) {
    id
    zid
    amount
    reception_id
  }
}
`;
exports.getEntriesByReceptionIdsStringQuery = getEntriesByReceptionIdsStringQuery;
