import type { Session } from "@remix-run/node";
import {
  CURRENCY_PREFIX,
  buildPurchaseOrderDetailsCostAttributes,
  calculatePurchaseOrderFinancials,
  getNewlyAppliedRejectionRuleSteps,
  getNewDateByFormat,
  getStringFullDate,
  getZauruDateByText,
  handlePossibleAxiosErrors,
  mergeJsonMemo,
  parseJsonMemo,
} from "@zauru-sdk/common";
import {
  commitSession,
  createNewPurchaseOrder,
  deleteDelivery,
  deletePurchaseOrder,
  deleteReception,
  getDischargeDetailsByPurchaseOrderIds,
  getLotesWithPurchaseFormated,
  getPurchase,
  getPurchaseOrder,
  getPurchasesListDataTables,
  getVariablesByName,
  inactivarLote,
  updateReceivedPurchaseOrder,
  userMsgFromAxiosUtils,
} from "@zauru-sdk/services";
import {
  AxiosUtilsResponse,
  DataTablesFilterBody,
  HTMLPurchasesListSchema,
  LoteWithPurchaseFormatedSchema,
  ObjectKeyString,
  PurchaseOrderFinancialDetail,
  PurchaseOrderGraphQL,
  PurchasesDataTableListFormatedSchema,
  PurchasesListResponseSchema,
  RejectionPercentageApplication,
  RejectionPercentageLayers,
  UpdateOchAndDisResult,
  UpdatePurchaseOrderBody,
} from "@zauru-sdk/types";
import { getActiveRejectionPercentageAdjustmentRules } from "./rejectionPercentageAdjustmentRules.utils.js";

/**
 * Obtiene el listado de ordenes de compra, formateado especialmente para armar la tabla de edición de porcentajes y tolerancia
 * @param headers
 * @param session
 * @returns
 */
export const getPurchasesDataTableListFormated = async (
  headers: any,
  session: Session,
  params: {
    page: string | null;
    perPage: string | null;
    search: string | null;
    from_production_agency_id?: boolean;
  },
): Promise<
  AxiosUtilsResponse<
    PurchasesListResponseSchema<LoteWithPurchaseFormatedSchema>
  >
> => {
  return handlePossibleAxiosErrors(async () => {
    //PASO 1: Obtengo las variables, para buscar mi tag_id y mi basket_id
    const {
      recepciones_tag_id: tag_id,
      recepciones_basket_item_id: basket_id,
      production_agency_id: temp_production_agency_id,
    } = await getVariablesByName(headers, session, [
      "recepciones_tag_id",
      "recepciones_basket_item_id",
      "production_agency_id",
    ]);
    const hashProductionAgencyId = JSON.parse(
      temp_production_agency_id ?? "{}",
    );
    const production_agency_id =
      hashProductionAgencyId[session.get("agency_id")];

    const agency_id = params.from_production_agency_id
      ? production_agency_id
      : session.get("agency_id");

    //PASO 2: Busco mis ordenes de compra
    const ordersDataTablesResponse = await getOrdersDataTables(
      headers,
      params?.page ? Number(params?.page) : 1,
      params?.perPage ? Number(params?.perPage) : 10,
      params?.search ?? "",
      tag_id,
      agency_id,
    );

    if (ordersDataTablesResponse.error) {
      throw new Error(ordersDataTablesResponse.userMsg);
    }

    const ordersDataTables = ordersDataTablesResponse?.data;

    //PASO 3: Busco mis lotes
    const lotesResponse = await getLotesWithPurchaseFormated(
      headers,
      agency_id,
      Number(basket_id),
      ordersDataTables?.orders ?? {},
      ordersDataTables?.desde,
      ordersDataTables?.hasta,
    );

    if (lotesResponse.error) {
      throw new Error(lotesResponse.userMsg);
    }

    //PASO 4: Retorno la información
    return {
      recordsTotal: ordersDataTables?.recordsTotal ?? 0,
      recordsFiltered: ordersDataTables?.recordsFiltered ?? 0,
      draw: ordersDataTables?.draw ?? 0,
      data: lotesResponse?.data ?? [],
    };
  });
};

/**
 *
 * @param headers
 * @param tag_id
 * @param agency_id
 * @param page
 * @param perPage
 * @param search
 * @returns
 */
const getOrdersDataTables = async (
  headers: any,
  page?: number,
  perPage?: number,
  search?: string,
  tag_id?: string,
  agency_id?: string,
): Promise<
  AxiosUtilsResponse<{
    orders: ObjectKeyString<PurchasesDataTableListFormatedSchema>;
    desde?: string;
    hasta?: string;
    draw: number;
    recordsFiltered: number;
    recordsTotal: number;
  }>
> => {
  return handlePossibleAxiosErrors(async () => {
    const body: DataTablesFilterBody = {
      order: { "0": { column: "1", dir: "desc" } },
      start: ((page ?? 1) - 1) * (perPage ?? 0),
      length: perPage ?? 0,
      search: { value: search ?? "", regex: false },
      tag: tag_id,
      agency: agency_id,
    };

    //Voy por las ordenes y las ordeno por fecha de recepción
    const ordersDataTablesResponse = await getPurchasesListDataTables(
      headers,
      body,
    );
    const ordersDataTables = ordersDataTablesResponse.data;
    const orders = ordersDataTables?.data.sort(
      (a: HTMLPurchasesListSchema, b: HTMLPurchasesListSchema) =>
        getNewDateByFormat(a.rd).getTime() - getNewDateByFormat(b.rd).getTime(),
    );

    const purchaseOrders: ObjectKeyString<PurchasesDataTableListFormatedSchema> =
      {};
    orders?.forEach((value: HTMLPurchasesListSchema) => {
      const id_i_pos = value.z.indexOf("purchase_orders/") + 16;
      const id_f_pos = value.z.indexOf('">');
      const zid_f_pos = value.z.indexOf("</a>");
      const id_n_i_pos = value.i.indexOf(">");
      const id_n_f_pos = value.i.indexOf("</a>");
      const new_date = getNewDateByFormat(value.dte);
      const ven_i_pos = value.ven.indexOf('">');
      const ven_f_pos = value.ven.indexOf("</a>");
      const id_number = value.i.substring(id_n_i_pos + 1, id_n_f_pos);
      const purchase_id = value.DT_RowId.replace(
        "purchases-purchase-order-",
        "",
      );

      purchaseOrders[id_number] = {
        id: value.z.substring(id_i_pos, id_f_pos),
        zid: value.z.substring(id_f_pos + 2, zid_f_pos),
        id_number: Number(id_number),
        no_orden: Number(purchase_id),
        dte: new_date,
        o: Boolean(value.o),
        vendor: value.ven.substring(ven_i_pos + 2, ven_f_pos),
        po_editable: parseInt(value.due.substring(1)) > 0,
        dis: Number(value.dis),
        och: Number(value.och),
        rd: value.rd,
      } as PurchasesDataTableListFormatedSchema;
    });

    return {
      orders: purchaseOrders,
      draw: ordersDataTables?.draw ?? 0,
      recordsFiltered: ordersDataTables?.recordsFiltered ?? 0,
      recordsTotal: ordersDataTables?.recordsTotal ?? 0,
      desde: orders?.length ? getZauruDateByText(orders[0].rd) : undefined,
      hasta: orders?.length
        ? getZauruDateByText(orders[orders.length - 1].rd)
        : undefined,
    };
  });
};

/**
 * getPurchaseOrderDataTables Obtiene una orden de compra ya formateada con todos sus campos.
 * @param headers
 * @param tag_id
 * @param agency_id
 * @param search
 * @returns
 */
export const getPurchaseOrderDataTables = async (
  headers: any,
  search: string,
  tag_id?: string,
  agency_id?: string,
): Promise<PurchasesDataTableListFormatedSchema> => {
  const body: DataTablesFilterBody = {
    order: { "0": { column: "1", dir: "desc" } },
    start: 0,
    length: 0,
    search: { value: search, regex: false },
    tag: tag_id,
    agency: agency_id,
  };

  //Voy por las ordenes y las ordeno por fecha de recepción
  const ordersDataTablesResponse = await getPurchasesListDataTables(
    headers,
    body,
  );

  const ordersDataTables = ordersDataTablesResponse.data;

  const getPurchaseOrderFormated = (
    value: HTMLPurchasesListSchema,
  ): PurchasesDataTableListFormatedSchema => {
    const id_i_pos = value.z.indexOf("purchase_orders/") + 16;
    const id_f_pos = value.z.indexOf('">');
    const zid_f_pos = value.z.indexOf("</a>");
    const id_n_i_pos = value.i.indexOf(">");
    const id_n_f_pos = value.i.indexOf("</a>");
    const new_date = getNewDateByFormat(value.dte);
    const ven_i_pos = value.ven.indexOf('">');
    const ven_f_pos = value.ven.indexOf("</a>");
    const id_number = value.i.substring(id_n_i_pos + 1, id_n_f_pos);
    const purchase_id = value.DT_RowId.replace("purchases-purchase-order-", "");

    return {
      id: value.z.substring(id_i_pos, id_f_pos),
      zid: value.z.substring(id_f_pos + 2, zid_f_pos),
      id_number: Number(id_number),
      no_orden: Number(purchase_id),
      dte: new_date,
      o: Boolean(value.o),
      vendor: value.ven.substring(ven_i_pos + 2, ven_f_pos),
      po_editable: parseInt(value.due.substring(1)) > 0,
      dis: Number(value.dis),
      och: Number(value.och),
      rd: value.rd,
    } as PurchasesDataTableListFormatedSchema;
  };

  !ordersDataTables?.data?.length &&
    console.log(
      "========== NO SE ENCONTRO NINGUNA ORDEN DE COMPRA ===========",
    );

  const purchaseOrderDataTable = getPurchaseOrderFormated(
    ordersDataTables?.data[0] as HTMLPurchasesListSchema,
  );

  return purchaseOrderDataTable;
};

type PurchaseOrderPriceUpdateInput = {
  purchase_order_details_attributes?: Record<
    string,
    { unit_cost: number; item_id: number; id: number; cost?: number }
  >;
  memo?: string;
  discount?: number;
  other_charges?: number | string;
};

const unitCostOverridesFromAttributes = (
  attributes?: PurchaseOrderPriceUpdateInput["purchase_order_details_attributes"],
): Map<number, number> => {
  const unitCostByDetailId = new Map<number, number>();
  for (const detail of Object.values(attributes ?? {})) {
    const id = Number(detail.id);
    const unitCost = Number(detail.unit_cost);
    if (Number.isFinite(id) && Number.isFinite(unitCost)) {
      unitCostByDetailId.set(id, unitCost);
    }
  }
  return unitCostByDetailId;
};

/**
 * updatePurchaseItemPrice
 * Writes unit_cost and the matching line `cost` (qty × unit_cost) so Baculo
 * refreshes subtotal. Recalculates monetary discount when it is not passed.
 */
export const updatePurchaseItemPrice = async (
  headers: any,
  data: PurchaseOrderPriceUpdateInput,
  purchase_id: number,
  session?: Session,
): Promise<AxiosUtilsResponse<boolean>> => {
  return handlePossibleAxiosErrors(async () => {
    const restPurchaseResponse = await getPurchase(headers, purchase_id);
    if (restPurchaseResponse.error || !restPurchaseResponse.data) {
      throw new Error(
        restPurchaseResponse.userMsg ||
          "No se pudo obtener la orden de compra para actualizar el precio",
      );
    }

    const loadedPurchase = restPurchaseResponse.data;
    const details = extractPurchaseOrderFinancialDetails(loadedPurchase);
    if (details.length === 0) {
      throw new Error(
        "No se pudieron obtener los detalles de la orden de compra para actualizar el costo",
      );
    }

    const unitCostByDetailId = unitCostOverridesFromAttributes(
      data.purchase_order_details_attributes,
    );
    const mergedDetails = details.map((detail) => {
      const id = Number(detail.id);
      return {
        ...detail,
        unit_cost: unitCostByDetailId.get(id) ?? detail.unit_cost,
      };
    });
    const detailsAttributes = buildPurchaseOrderDetailsCostAttributes(
      mergedDetails,
      unitCostByDetailId,
    );
    if (Object.keys(detailsAttributes).length === 0) {
      throw new Error(
        "No se pudieron armar los costos de línea de la orden de compra",
      );
    }

    let discount = data.discount;
    if (discount === undefined) {
      const rules = await getActiveRejectionPercentageAdjustmentRules(
        headers,
        session,
      );
      const purchaseRecord = loadedPurchase as {
        reference?: string;
        payee_category_id?: number;
        payee?: { payee_category_id?: number };
      };
      discount = calculatePurchaseOrderFinancials({
        details: mergedDetails,
        memo: data.memo ?? loadedPurchase.memo,
        rules,
        ctx: {
          itemIds: extractPurchaseOrderItemIds(loadedPurchase),
          tipo: purchaseRecord.reference,
          providerCategoryId:
            purchaseRecord.payee?.payee_category_id ??
            purchaseRecord.payee_category_id,
        },
      }).discount;
    }

    const body = {
      purchase_order: {
        purchase_order_details_attributes: detailsAttributes,
        ...(data.memo !== undefined ? { memo: data.memo } : {}),
        discount,
        ...(data.other_charges !== undefined && data.other_charges !== null
          ? { other_charges: Number(data.other_charges) }
          : {}),
      },
    } as UpdatePurchaseOrderBody;
    const responseUpdate = await updateReceivedPurchaseOrder(
      headers,
      body,
      purchase_id,
    );

    if (responseUpdate.error || responseUpdate.data === null) {
      throw new Error(responseUpdate.userMsg);
    }

    return true;
  });
};

const extractPurchaseOrderFinancialDetails = (
  purchase: unknown,
): PurchaseOrderFinancialDetail[] => {
  if (purchase == null || typeof purchase !== "object") return [];
  const record = purchase as Record<string, unknown>;
  const raw =
    record.purchase_order_details ??
    record.purchase_order_details_attributes ??
    record.details ??
    [];
  if (Array.isArray(raw)) return raw as PurchaseOrderFinancialDetail[];
  if (raw && typeof raw === "object") {
    return Object.values(raw) as PurchaseOrderFinancialDetail[];
  }
  return [];
};

const extractPurchaseOrderItemIds = (purchase: unknown): number[] => {
  if (purchase == null || typeof purchase !== "object") return [];
  const record = purchase as Record<string, unknown>;
  const raw =
    record.purchase_order_details ??
    record.purchase_order_details_attributes ??
    record.details ??
    [];
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object"
      ? Object.values(raw)
      : [];
  return list
    .map((detail) => Number((detail as { item_id?: number }).item_id))
    .filter((itemId) => Number.isFinite(itemId));
};

/**
 * updateOchAndDis
 * Updates rejectionPercentage in purchase_order.memo and the monetary
 * purchase_orders.discount (qty × unit_cost × % / 100). Optionally other_charges.
 * Prefer `rejectionApplication` (delta + mode) so successive layers are preserved.
 * `data.discount` is a legacy alias for the rejection percentage, not money.
 */
export const updateOchAndDis = async (
  headers: any,
  data: {
    rejectionApplication?: RejectionPercentageApplication;
    rejectionLayers?: RejectionPercentageLayers;
    rejectionPercentage?: number | string;
    discount?: number | string;
    other_charges?: number | string;
    memo?: string | object;
  },
  purchase_id: number,
  session?: Session,
): Promise<AxiosUtilsResponse<UpdateOchAndDisResult>> => {
  return handlePossibleAxiosErrors(async () => {
    let currentMemo = data.memo;
    let liveMemo: string | object | undefined;
    let details: PurchaseOrderFinancialDetail[] = [];
    let loadedPurchase: unknown;

    const restPurchaseResponse = await getPurchase(headers, purchase_id);
    if (!restPurchaseResponse.error && restPurchaseResponse.data) {
      loadedPurchase = restPurchaseResponse.data;
      liveMemo = restPurchaseResponse.data.memo;
      if (currentMemo === undefined) {
        currentMemo = restPurchaseResponse.data.memo;
      }
      details = extractPurchaseOrderFinancialDetails(restPurchaseResponse.data);
    }

    if ((currentMemo === undefined || details.length === 0) && session) {
      const purchaseOrderResponse = await getPurchaseOrder(session, purchase_id, {
        withLotStocksToMyAgency: false,
        withPayee: true,
        withReceptions: false,
      });

      if (purchaseOrderResponse.error || !purchaseOrderResponse.data) {
        throw new Error(
          purchaseOrderResponse.userMsg ||
            "No se pudo obtener la orden de compra para actualizar el porcentaje de rechazo",
        );
      }

      if (liveMemo === undefined) {
        liveMemo = purchaseOrderResponse.data.memo;
      }
      if (currentMemo === undefined) {
        currentMemo = purchaseOrderResponse.data.memo;
      }
      if (details.length === 0) {
        details = extractPurchaseOrderFinancialDetails(
          purchaseOrderResponse.data,
        );
      }
      if (loadedPurchase == null) {
        loadedPurchase = purchaseOrderResponse.data;
      }
    }

    if (currentMemo === undefined) {
      throw new Error(
        "memo or session is required to update rejectionPercentage",
      );
    }

    if (details.length === 0) {
      throw new Error(
        restPurchaseResponse.userMsg ||
          "No se pudieron obtener los detalles de la orden de compra para calcular el descuento",
      );
    }

    const rules = await getActiveRejectionPercentageAdjustmentRules(
      headers,
      session,
    );
    const purchaseRecord = loadedPurchase as
      | {
          reference?: string;
          payee_category_id?: number;
          payee?: { payee_category_id?: number };
        }
      | undefined;
    const payee = purchaseRecord?.payee;
    const itemIds = extractPurchaseOrderItemIds(loadedPurchase);
    const tipo = purchaseRecord?.reference;
    const memoForOrigin = liveMemo ?? currentMemo;
    const previousCalculations =
      parseJsonMemo(memoForOrigin).rejectionCalculations;

    const hasExplicitLayers = data.rejectionLayers != null;
    const hasApplication = data.rejectionApplication != null;

    const financials = calculatePurchaseOrderFinancials({
      details,
      memo: memoForOrigin,
      ...(hasExplicitLayers ? { rejectionLayers: data.rejectionLayers } : {}),
      ...(hasApplication
        ? { rejectionApplication: data.rejectionApplication }
        : {}),
      ...(!hasExplicitLayers && !hasApplication
        ? {
            rejectionPercentage: Number(
              data?.rejectionPercentage ?? data?.discount ?? 0,
            ),
          }
        : {}),
      rules,
      ctx: {
        itemIds,
        tipo,
        providerCategoryId:
          payee?.payee_category_id ??
          (purchaseRecord as { payee_category_id?: number } | undefined)
            ?.payee_category_id,
      },
    });

    const newlyAppliedSteps = getNewlyAppliedRejectionRuleSteps(
      previousCalculations,
      financials.rejectionCalculations,
    );

    const persistResponse = await updatePurchaseItemPrice(
      headers,
      {
        memo: mergeJsonMemo(memoForOrigin, {
          rejectionPercentage: financials.rejectionPercentage,
          rejectionCalculations: financials.rejectionCalculations,
          rejectionLayers: financials.rejectionLayers,
        }),
        discount: financials.discount,
        ...(data.other_charges !== undefined && data.other_charges !== null
          ? { other_charges: Number(data.other_charges) }
          : {}),
      },
      purchase_id,
      session,
    );

    if (persistResponse.error) {
      throw new Error(persistResponse.userMsg);
    }

    return {
      rejectionPercentage: financials.rejectionPercentage,
      rejectionLayers: financials.rejectionLayers,
      rejectionCalculations: financials.rejectionCalculations,
      newlyAppliedSteps,
    };
  });
};

/**
 * Obtengo los id's de las órdenes de compra en un arreglo numérico
 * @param headers
 * @param session
 * @param extraParams
 * @returns
 */
export const getOrderIDS = async (
  headers: any,
  session: Session,
  extraParams: {
    vendor?: string;
    vendor_category?: string;
    item?: string;
    desde?: string;
    hasta?: string;
  },
): Promise<AxiosUtilsResponse<number[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const { recepciones_tag_id: tag_id } = await getVariablesByName(
      headers,
      session,
      ["recepciones_tag_id", "recepciones_basket_item_id"],
    );

    const body: DataTablesFilterBody = {
      order: { "0": { column: "1", dir: "desc" } },
      start: 0,
      length: 2000, //para ir por todas
      search: { value: "", regex: false },
      tag: tag_id,
      agency: session.get("agency_id") ?? undefined,
      vendor: extraParams.vendor,
      vendor_category: extraParams.vendor_category,
      item: extraParams.item,
      Desde: extraParams.desde,
      Hasta: extraParams.hasta,
    };

    //Voy por las ordenes y las ordeno por fecha de recepción
    const ordersDataTablesResponse = await getPurchasesListDataTables(
      headers,
      body,
    );

    const ordersDataTables = ordersDataTablesResponse.data;

    return (
      ordersDataTables?.data?.map((x) =>
        Number(x.DT_RowId.replace("purchases-purchase-order-", "")),
      ) ?? []
    );
  });
};

/**
 * deleteOrder
 * @returns
 */
export const deletePurchaseOrderProcess = async (
  headers: any,
  session: Session,
  id: string | number,
) => {
  return handlePossibleAxiosErrors(async () => {
    const {
      data: purchaseOrder,
      error: poError,
      userMsg: poUserMsg,
    } = await getPurchaseOrder(session, id);

    if (poError || !purchaseOrder) {
      throw new Error(poUserMsg);
    }

    const dischargeDetails = await getDischargeDetailsByPurchaseOrderIds(
      session,
      headers,
      [purchaseOrder.id],
    );
    if (dischargeDetails.error) {
      throw new Error(
        userMsgFromAxiosUtils(dischargeDetails.userMsg) ||
          "No se pudieron consultar los pagos de la orden de compra",
      );
    }
    const hasOpenDischarges = (dischargeDetails.data ?? []).some(
      (detail) => detail.discharge != null && detail.discharge.voided !== true,
    );
    if (hasOpenDischarges) {
      throw new Error("No se puede eliminar: tiene pagos asociados.");
    }

    //Elimino las recepciones si es que tiene
    for (const reception of purchaseOrder.receptions) {
      if (reception.received && !reception.voided) {
        const responseDeleteReception = await deleteReception(
          headers,
          reception.id,
          purchaseOrder.id,
        );

        if (responseDeleteReception.error || !responseDeleteReception.data) {
          throw new Error(responseDeleteReception.userMsg);
        }
      }
    }

    //Elimino los envíos si es que tiene
    for (const ship of purchaseOrder.shipment_purchase_orders) {
      const responseDeleteShip = await deleteDelivery(
        headers,
        ship.shipment_id,
      );

      if (responseDeleteShip.error || !responseDeleteShip.data) {
        throw new Error(responseDeleteShip.userMsg);
      }
    }

    //Inactivo los lotes que tenga
    for (const lot of purchaseOrder.lots) {
      await inactivarLote(headers, lot.id);
    }

    const responseDeletePO = await deletePurchaseOrder(headers, id);
    if (responseDeletePO.error) {
      throw new Error(
        userMsgFromAxiosUtils(responseDeletePO.userMsg) ||
          "No se pudo eliminar la orden de compra",
      );
    }

    return true;
  }).then((result) => {
    if (!result.error) return result;
    return {
      ...result,
      userMsg: userMsgFromAxiosUtils(result.userMsg),
    };
  });
};

/**
 * updatePurchaseOrderReception
 * @param headers
 * @param data
 * @param purchase_id
 * @returns
 */
export const updatePurchaseOrderReception = async (
  headers: any,
  data: {
    payee_id?: string;
    purchase_order_details_attributes: Record<
      string,
      { item_id: number; id: number }
    >;
  },
  purchase_id: number,
): Promise<AxiosUtilsResponse<boolean>> => {
  return handlePossibleAxiosErrors(async () => {
    const body = {
      purchase_order: {
        payee_id: data.payee_id,
        purchase_order_details_attributes:
          data.purchase_order_details_attributes,
      },
    } as UpdatePurchaseOrderBody;
    const responseUpdate = await updateReceivedPurchaseOrder(
      headers,
      body,
      purchase_id,
    );

    if (responseUpdate.error || responseUpdate.data === null) {
      throw new Error(responseUpdate.userMsg);
    }

    return true;
  });
};

//============================================ METODOS TASK (Commits de sesión para dejar las notificaciones de editando...)
export type TaskSchema = {
  timeStamp: number;
  iniciada: string;
  total_ordenes: number;
  completadas: number;
};

/**
 * Commitea una task iniciada para la pantalla de edición masiva de órdenes de compra
 * @param session
 * @param ordenes
 * @param timeStamp
 */
export const commitTask = async (
  session: Session,
  ordenes: Array<number>,
  timeStamp: number,
) => {
  const newTask = {
    timeStamp,
    iniciada: getStringFullDate(new Date()),
    total_ordenes: ordenes.length,
    completadas: 0,
  } as TaskSchema;
  const updateTasks = (session.get("updateTasks") ?? []) as Array<TaskSchema>;
  session.set("updateTasks", [...updateTasks, newTask]);
  await commitSession(session);
};

/**
 * Comitea una task finalizada para la pantalla de edición de órdenes de compra masiva
 * @param session
 * @param timeStamp
 */
export const commitEndTask = async (session: Session, timeStamp: number) => {
  let updateTasks = session.get("updateTasks") as Array<TaskSchema>;
  if (
    Array.isArray(updateTasks) &&
    updateTasks.some((task: TaskSchema) => task.timeStamp === timeStamp)
  ) {
    updateTasks = updateTasks.map((x: TaskSchema) => {
      if (x.timeStamp === timeStamp) {
        return {
          ...x,
          completadas: Number(x.completadas) + 1,
        } as TaskSchema;
      }
      return x;
    });
    session.set("updateTasks", updateTasks);
    await commitSession(session);
  }
};

/**
 * Elimina de la sesión una task.
 * @param session
 * @param timeStamp
 */
export const deleteTask = async (
  session: Session,
  timeStamp: number,
): Promise<boolean> => {
  let updateTasks = session.get("updateTasks") as Array<TaskSchema>;
  if (
    Array.isArray(updateTasks) &&
    updateTasks.some((task: TaskSchema) => task.timeStamp === timeStamp)
  ) {
    //La elimino de la lista
    updateTasks = updateTasks.filter((task) => task.timeStamp !== timeStamp);
    session.set("updateTasks", updateTasks);
    await commitSession(session);
    return true;
  }
  return false;
};

/**
 * createNewLabItemRequest
 * @param headers
 * @param session
 * @param body
 * @returns
 */
export const createNewLabItemRequest = (
  headers: any,
  session: Session,
  body: Partial<PurchaseOrderGraphQL> & { [key: string]: any },
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL>> => {
  return handlePossibleAxiosErrors(async () => {
    const { lab_charge_term_default_id, lab_agency_id, laboratory_proyect_id } =
      await getVariablesByName(headers, session, [
        "lab_charge_term_default_id",
        "lab_agency_id",
        "laboratory_proyect_id",
      ]);

    //const id_number = generateDistinctCode("POLAB");

    const insumos = JSON.parse(body.insumos) as {
      item_id: number;
      booked_quantity: number;
    }[];

    const sendBody = {
      ...body,
      shipping_date: body.issue_date,
      charge_term_id: Number(lab_charge_term_default_id),
      agency_id: Number(lab_agency_id),
      currency_id: CURRENCY_PREFIX.find((x) => x.prefix === "Q")?.id,
      incoterm_id: 1,
      taxable: false,
      import: false,
      //id_number, //Dejo de enviarlo ya que lo configuré de forma automática en zauru
      reference: "LABORATORIO - Solicitud de insumos desde WebApp",
      origin: "LABORATORIO",
      purchase_order_details: insumos.map((x) => {
        return {
          booked_quantity: x.booked_quantity,
          item_id: x.item_id,
          unit_cost: 1,
          tag_id: Number(laboratory_proyect_id),
        };
      }),
      tagging_purchase_orders: [
        { tag_id: Number(laboratory_proyect_id) },
      ],
    } as Partial<PurchaseOrderGraphQL>;

    const response = await createNewPurchaseOrder(headers, sendBody);

    if (!response.data || response.error) {
      throw new Error(
        "Ocurrió un error al crear la recepción de insumos: " +
          response.userMsg,
      );
    }

    return response.data;
  });
};
