import type { Session } from "@remix-run/node";
import {
  arrayToObject,
  convertToFormData,
  formatDateToUTC,
  getBasketsSchema,
  handlePossibleAxiosErrors,
  reduceAdd,
} from "@zauru-sdk/common";
import {
  AxiosUtilsResponse,
  BasketSchema,
  DataTablesFilterBody,
  GeneratedPurchaseOrdersPDFResult,
  GenerateSelectedPurchaseOrdersPDFBody,
  HTMLPurchasesListSchema,
  NewPurchaseOrderResponse,
  PDFResult,
  PurchaseOrderDetailsGraphQL,
  PurchaseOrderGraphQL,
  PurchasesListResponseSchema,
  SelectFieldOption,
  TaggingPurchaseOrderGraphQL,
  UpdatePurchaseOrderBody,
} from "@zauru-sdk/types";
import { httpZauru } from "./httpZauru.js";
import { getGraphQLAPIHeaders, getVariablesByName } from "../common.js";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import {
  getLast100ReceptionsStringQuery,
  getPurchaseOrderByIdNumberStringQuery,
  getPurchaseOrderStringQuery,
  getPurchaseOrdersBetweenDatesStringQuery,
  getPurchaseOrdersByIdsStringQuery,
  getPurchaseOrdersByConsolidateIdsStringQuery,
  getPurchaseOrdersByReferenceStringQuery,
} from "@zauru-sdk/graphql";

/**
 * markAsReceivePurchaseOrder
 * Esta función sólo se utiliza cuando se van a marcar como recibida toda la órden de compra, se recibe todo lo que se envío
 * si se quiere recibir parcialmente, utilizar el endpoint de /receptions
 * @param headers
 * @param body
 * @returns
 */
export const markAsReceivePurchaseOrder = (
  headers: any,
  body: Partial<PurchaseOrderGraphQL> & { fechaVencimiento?: string },
): Promise<AxiosUtilsResponse<boolean>> => {
  return handlePossibleAxiosErrors(async () => {
    const sendBody = { ...body };

    if (sendBody.fechaVencimiento) {
      await receiveLotPurchaseOrder(headers, sendBody as any);
    } else {
      await receivePurchaseOrder(headers, sendBody as any);
    }
    return true;
  });
};

/**
 * createNewPurchaseOrder
 * @param headers
 * @param body
 * @returns
 */
export type CreateNewPurchaseOrderType = Partial<
  Omit<PurchaseOrderGraphQL, "tagging_purchase_orders" | "purchase_order_details">
> & {
  purchase_order_details?: Partial<PurchaseOrderDetailsGraphQL>[];
  tagging_purchase_orders?: Partial<TaggingPurchaseOrderGraphQL>[];
  force_preauthorized?: boolean;
};
export const createNewPurchaseOrder = (
  headers: any,
  body: CreateNewPurchaseOrderType,
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL>> => {
  return handlePossibleAxiosErrors(async () => {
    let sendBody = {
      ...body,
      purchase_order_details_attributes: arrayToObject(
        body?.purchase_order_details,
      ),
      tag_ids: [
        "",
        ...(body?.tagging_purchase_orders?.map((x) => x?.tag_id?.toString()) ??
          []),
      ],
    } as any;

    delete sendBody.__rvfInternalFormId;
    delete sendBody.tagging_purchase_orders;
    delete sendBody.purchase_order_details;

    sendBody = {
      purchase_order: sendBody,
    };

    if (sendBody.pdf) {
      if (!(sendBody?.pdf instanceof File) || sendBody.pdf?.size <= 0) {
        delete headers["Content-type"];
        delete sendBody.pdf;

        sendBody = convertToFormData(sendBody);
      }
    }

    const response = await httpZauru.post<PurchaseOrderGraphQL>(
      `/purchases/purchase_orders.json`,
      sendBody,
      { headers },
    );

    return response.data;
  });
};

export const getPurchaseOrdersByReference = (
  graphqlHeaders: Record<string, string>,
  reference: string,
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpGraphQLAPI.post<{
      data?: { purchase_orders?: PurchaseOrderGraphQL[] };
      errors?: { message: string }[];
    }>(
      "",
      { query: getPurchaseOrdersByReferenceStringQuery(reference) },
      { headers: graphqlHeaders },
    );
    if (response.data?.errors?.length) {
      throw new Error(response.data.errors.map((error) => error.message).join(";"));
    }
    return response.data?.data?.purchase_orders ?? [];
  });
};

const GRAPHQL_ID_CHUNK = 200;

export const getPurchaseOrdersByIds = (
  session: Session,
  purchaseOrderIds: Array<number | string>,
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const ids = [
      ...new Set(
        purchaseOrderIds
          .map((id) => Number(id))
          .filter((id) => Number.isFinite(id) && id > 0),
      ),
    ];
    if (ids.length === 0) {
      return [];
    }

    const headers = await getGraphQLAPIHeaders(session);
    const collected: PurchaseOrderGraphQL[] = [];
    for (let index = 0; index < ids.length; index += GRAPHQL_ID_CHUNK) {
      const chunk = ids.slice(index, index + GRAPHQL_ID_CHUNK);
      const response = await httpGraphQLAPI.post<{
        data?: { purchase_orders?: PurchaseOrderGraphQL[] };
        errors?: { message: string }[];
      }>(
        "",
        { query: getPurchaseOrdersByIdsStringQuery(chunk) },
        { headers },
      );
      if (response.data?.errors?.length) {
        throw new Error(
          response.data.errors.map((error) => error.message).join(";"),
        );
      }
      collected.push(...(response.data?.data?.purchase_orders ?? []));
    }
    return collected;
  });
};

/**
 * Igual que `getPurchaseOrdersByIds`, con headers GraphQL de la entidad
 * seleccionada (ver `withSelectedEntity`).
 */
export const getPurchaseOrdersByIdsWithGraphQLHeaders = (
  graphqlHeaders: Record<string, string>,
  purchaseOrderIds: Array<number | string>,
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const ids = [
      ...new Set(
        purchaseOrderIds
          .map((id) => Number(id))
          .filter((id) => Number.isFinite(id) && id > 0),
      ),
    ];
    if (ids.length === 0) {
      return [];
    }

    const collected: PurchaseOrderGraphQL[] = [];
    for (let index = 0; index < ids.length; index += GRAPHQL_ID_CHUNK) {
      const chunk = ids.slice(index, index + GRAPHQL_ID_CHUNK);
      const response = await httpGraphQLAPI.post<{
        data?: { purchase_orders?: PurchaseOrderGraphQL[] };
        errors?: { message: string }[];
      }>(
        "",
        { query: getPurchaseOrdersByIdsStringQuery(chunk) },
        { headers: graphqlHeaders },
      );
      if (response.data?.errors?.length) {
        throw new Error(
          response.data.errors.map((error) => error.message).join(";"),
        );
      }
      collected.push(...(response.data?.data?.purchase_orders ?? []));
    }
    return collected;
  });
};

/**
 *
 * @param headers
 * @param body
 * @returns
 */
export const createNewAuthorizedPurchaseOrder = (
  headers: any,
  body: CreateNewPurchaseOrderType,
  withReceive: boolean = true,
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL>> => {
  return handlePossibleAxiosErrors(async () => {
    const sendBody = {
      ...body,
      purchase_order_details_attributes: arrayToObject(
        body?.purchase_order_details,
      ),
      tag_ids: [
        "",
        ...(body?.tagging_purchase_orders?.map((x) => x?.tag_id?.toString()) ??
          []),
      ],
    } as any;
    delete sendBody.tagging_purchase_orders;
    delete sendBody.purchase_order_details;
    const response = await httpZauru.post<PurchaseOrderGraphQL>(
      `/purchases/purchase_orders.json`,
      { purchase_order: sendBody },
      { headers },
    );

    await httpZauru.get<any>(
      `/purchases/purchase_orders/${response.data.id}/authorize.json`,
      { headers },
    );

    if (withReceive) {
      if (sendBody.fechaVencimiento) {
        await receiveLotPurchaseOrder(headers, response.data as any);
      } else {
        await receivePurchaseOrder(headers, response.data);
      }
    }

    return response.data;
  });
};

/**
 * authorizePurchaseOrder
 * @param headers
 * @param id
 * @returns
 */
export const authorizePurchaseOrder = (
  headers: any,
  id: number | string,
): Promise<AxiosUtilsResponse<boolean>> => {
  return handlePossibleAxiosErrors(async () => {
    await httpZauru.get<any>(
      `/purchases/purchase_orders/${id}/authorize.json`,
      { headers },
    );
    return true;
  });
};

/**
 * receiveLotPurchaseOrder
 * @param headers
 * @param body
 * @returns
 */
export const receiveLotPurchaseOrder = (
  headers: any,
  body: PurchaseOrderGraphQL & { fechaVencimiento: string },
): Promise<AxiosUtilsResponse<boolean>> => {
  return handlePossibleAxiosErrors(async () => {
    const sendBody = {
      agency_id: body.agency_id,
      delivery_date: body.issue_date,
      id: body.id,
      needs_transit: false,
      purchase_order_details_attributes: arrayToObject(
        body.purchase_order_details?.map((x: any) => {
          const newDetail = {
            id: x.id,
            booked_quantity: x.booked_quantity,
            item_id: x.item_id,
            lot_delivered_quantity: [x.delivered_quantity],
            lot_name: [body.id_number],
            lot_expire: [body.fechaVencimiento],
          } as any;
          return newDetail;
        }),
      ),
    };
    await httpZauru.patch<any>(
      `/purchases/purchase_orders/${body.id}/receive_action`,
      { purchase_order: sendBody },
      { headers },
    );
    return true;
  });
};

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
export const receivePurchaseOrder = (
  headers: any,
  body: PurchaseOrderGraphQL,
): Promise<AxiosUtilsResponse<boolean>> => {
  return handlePossibleAxiosErrors(async () => {
    const details = (body.purchase_order_details ?? []).filter(
      (detail) => Number(detail?.id) > 0,
    );
    const sendBody = {
      agency_id: body.agency_id,
      purchase_order_id: body.id,
      // La fecha de recepción es la de la OC: el evento contable es el mismo.
      received_at: body.issue_date,
      reception_details_attributes: details.map((detail) => ({
        purchase_order_detail_id: detail.id,
        item_id: detail.item_id,
        quantity: detail.booked_quantity ?? detail.delivered_quantity ?? 1,
      })),
    };
    await httpZauru.post<any>(
      `/purchases/purchase_orders/${body.id}/receptions.json`,
      { reception: sendBody },
      { headers },
    );
    return true;
  });
};

/**
 *
 * @param headers
 * @returns
 */
export const getNewPurchaseOrderInfo = (
  headers: any,
): Promise<AxiosUtilsResponse<NewPurchaseOrderResponse>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.get<NewPurchaseOrderResponse>(
      "/purchases/purchase_orders/new.json",
      { headers },
    );

    const purchasersList: SelectFieldOption[] = [];
    response.data?.purchasers?.forEach((purchaser: any) => {
      if (purchaser?.id) {
        purchasersList.push({
          value: purchaser?.id,
          label: purchaser?.name,
        });
      }
    });

    return { ...response.data, purchasersList } as NewPurchaseOrderResponse;
  });
};

/**
 * getPurchasesListDataTables Function for get all zauru orden-compras
 * @param headers
 * @returns
 */
export const getPurchasesListDataTables = (
  headers: any,
  body: DataTablesFilterBody,
): Promise<
  AxiosUtilsResponse<PurchasesListResponseSchema<HTMLPurchasesListSchema>>
> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.post<
      PurchasesListResponseSchema<HTMLPurchasesListSchema>
    >(`/purchases/purchase_orders/datatables.json`, body, { headers });

    return response.data;
  });
};

/**
 * getPurchasesList Function for get all zauru orden-compras
 * @param headers
 * @param params
 * @returns
 */
export const getPurchasesList = (
  headers: any,
  session: Session,
  params: {
    fechaInicio?: string;
    fechaFin?: string;
    item?: string | number;
    payeeCategory?: string | number;
    agency_id?: string | number;
  } = {},
  config?: { fromProduction?: boolean },
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    //Si quiere obtener los de producción, obtengo primero su agencia producción
    if (config?.fromProduction) {
      const { production_agency_id: temp_production_agency_id } =
        await getVariablesByName(headers, session, ["production_agency_id"]);
      const hashProductionAgencyId = JSON.parse(
        temp_production_agency_id ?? "{}",
      );
      const production_agency_id =
        hashProductionAgencyId[session.get("agency_id")];
      params.agency_id = production_agency_id;
    }

    const response = await httpZauru.get<PurchaseOrderGraphQL[]>(
      `/purchases/purchase_orders/export.json`,
      {
        headers,
        params,
      },
    );

    return response.data;
  });
};

/**
 * getPurchase Function for get an especific purchase order
 * @param headers
 * @returns
 */
export const getPurchase = (
  headers: any,
  purchase_order_id: number | string,
): Promise<
  AxiosUtilsResponse<
    PurchaseOrderGraphQL & {
      baskets_memo: BasketSchema[];
      baskets_memo_quantity: number;
    }
  >
> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru<PurchaseOrderGraphQL>(
      `/purchases/purchase_orders/${purchase_order_id}.json`,
      { method: "GET", headers },
    );

    const baskets_memo = getBasketsSchema(response.data.memo);
    const baskets_memo_quantity = baskets_memo
      .map((basket) => basket.total)
      .reduce(reduceAdd, 0);

    return {
      ...response.data,
      baskets_memo,
      baskets_memo_quantity,
    };
  });
};

/**
 * enablePurchase Enable a purchase order
 * @param headers
 * @param purchase_order_id
 * @param reception_id
 * @returns
 */
export const enablePurchase = (
  headers: any,
  purchase_order_id: number,
  reception_id: number,
): Promise<AxiosUtilsResponse<any>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.get<any>(
      `/purchases/receptions/${reception_id}/rebound.json?purchase_order_id=${purchase_order_id}`,
      { headers },
    );

    return response.data;
  });
};

/**
 * updatePurchaseOrder
 * @param headers
 * @param body
 * @param purchase_order_id
 * @returns
 */
export const updatePurchaseOrder = (
  headers: any,
  body: UpdatePurchaseOrderBody,
  purchase_order_id: number,
): Promise<AxiosUtilsResponse<any>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.patch<any>(
      `/purchases/purchase_orders/${purchase_order_id}.json`,
      body,
      { headers },
    );

    return response.data;
  });
};

/**
 * updatePurchaseOrder
 * @param headers
 * @param body
 * @param purchase_order_id
 * @returns
 */
export const updateReceivedPurchaseOrder = (
  headers: any,
  body: UpdatePurchaseOrderBody,
  purchase_order_id: number,
): Promise<AxiosUtilsResponse<any>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.patch<any>(
      `/purchases/purchase_orders/${purchase_order_id}/update_received.json`,
      body,
      { headers },
    );

    return response.data;
  });
};

/**
 * shallowUpdatePurchaseOrder
 * @param headers
 * @param body
 * @returns
 */
export const shallowUpdatePurchaseOrder = (
  headers: any,
  body: Partial<PurchaseOrderGraphQL>,
): Promise<AxiosUtilsResponse<any>> => {
  return handlePossibleAxiosErrors(async () => {
    const id = body.id;
    delete body.id;

    const response = await httpZauru.patch<any>(
      `/purchases/closed_purchase_orders/${id}/shallow_update.json`,
      { purchase_order: body },
      { headers },
    );

    return response.data;
  });
};

/**
 * getLast100Receptions
 * @param headers
 * @returns
 */
export const getLast100Receptions = (
  session: Session,
  agency_id?: number | string,
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);

    const response = await httpGraphQLAPI.post<{
      data: { purchase_orders: PurchaseOrderGraphQL[] };
      errors?: {
        message: string;
        extensions: { path: string; code: string };
      }[];
    }>(
      "",
      {
        query: getLast100ReceptionsStringQuery(agency_id),
      },
      { headers },
    );

    if (response.data.errors) {
      throw new Error(response.data.errors.map((x) => x.message).join(";"));
    }

    return response.data?.data?.purchase_orders;
  });
};

/**
 * getLast100Receptions
 * @param headers
 * @returns
 */
export const getLast100ReceptionsOnMyAgency = (
  session: Session,
  agency_id?: number | string,
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);

    const agencyId = agency_id ?? Number(session.get("agency_id"));

    const response = await httpGraphQLAPI.post<{
      data: { purchase_orders: PurchaseOrderGraphQL[] };
      errors?: {
        message: string;
        extensions: { path: string; code: string };
      }[];
    }>(
      "",
      {
        query: getLast100ReceptionsStringQuery(Number(agencyId)),
      },
      { headers },
    );

    if (response.data.errors) {
      throw new Error(response.data.errors.map((x) => x.message).join(";"));
    }

    return response.data?.data?.purchase_orders;
  });
};

/**
 * getPurchaseOrder
 * @param headers
 * @returns
 */
export const getPurchaseOrder = (
  session: Session,
  poId: string | number,
  config: {
    withLotStocksToMyAgency: boolean;
    withPayee: boolean;
    withReceptions: boolean;
  } = {
    withLotStocksToMyAgency: false,
    withPayee: false,
    withReceptions: true,
  },
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL>> => {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);

    const response = await httpGraphQLAPI.post<{
      data: { purchase_orders: PurchaseOrderGraphQL[] };
      errors?: {
        message: string;
        extensions: { path: string; code: string };
      }[];
    }>(
      "",
      {
        query: getPurchaseOrderStringQuery(Number(poId), {
          withLotStocks: config.withLotStocksToMyAgency,
          withPayee: config.withPayee,
          withReceptions: config.withReceptions,
        }),
      },
      { headers },
    );

    if (response.data.errors) {
      throw new Error(response.data.errors.map((x) => x.message).join(";"));
    }

    const tempResponse = response.data?.data?.purchase_orders[0];

    if (config.withLotStocksToMyAgency) {
      tempResponse.lots = tempResponse.lots.map((x) => {
        x.lot_stocks = x.lot_stocks.filter(
          (y) => y.agency_id === Number(session.get("agency_id")),
        );
        return x;
      });
    }

    return tempResponse;
  });
};

/**
 * getGraphQLPurchaseOrderBetweenDates
 * @param headers
 * @returns
 */
export const getGraphQLPurchaseOrderBetweenDates = (
  session: Session,
  dates: {
    startDate: string;
    endDate: string;
  },
  config: {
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
    itemId?: number | string; // Can be a single item or a comma-separated list of items
    reference?: string; // Can be a single reference or a comma-separated list of references
    payeeCategoryId?: number | string; // Single category or comma-separated list
    payeeId?: number | string; // Can be a single payee or a comma-separated list of payees
    betweenIssueDate?: boolean;
    withPODetails?: boolean;
    withLots?: boolean;
    withShipmentPurchaseOrders?: boolean;
    withWebAppRows?: boolean;
    payeeCategoryIds?: number[];
    excludePayeeCategoryIds?: number[];
    withLotStocks?: boolean;
    onlyFirstLot?: boolean;
    discountComparisonOperator?:
      | "_eq"
      | "_neq"
      | "_gte"
      | "_lte"
      | "_gt"
      | "_lt";
    discount?: number;
    excludeVoided?: boolean;
    tagId?: number;
    paid?: boolean;
    limit?: number;
  } = {},
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);

    // Valores por defecto para config
    const defaultConfig = {
      agencyFilter: true,
      consolidateIdFilter: false,
      useProductionAgencyId: false,
      onlyWithShipmentToMyAgency: false,
      onlyWithLotStocksToMyAgency: false,
      betweenIssueDate: false,
      withPODetails: true,
      withLots: true,
      withShipmentPurchaseOrders: true,
      withWebAppRows: true,
      payeeCategoryIds: [],
      excludePayeeCategoryIds: [],
      withLotStocks: false,
      excludeVoided: true,
    };

    // Combinar config con los valores por defecto
    const finalConfig = { ...defaultConfig, ...config };

    let agency_id = finalConfig.agencyId;

    if (finalConfig.useProductionAgencyId) {
      const { production_agency_id } = await getVariablesByName(
        headers,
        session,
        ["production_agency_id"],
      );
      const hashAgencyId = JSON.parse(production_agency_id ?? "{}");
      agency_id = hashAgencyId[session.get("agency_id")];
    }

    const query = getPurchaseOrdersBetweenDatesStringQuery(
      formatDateToUTC(dates.startDate),
      formatDateToUTC(dates.endDate),
      {
        ...finalConfig,
        agencyId: finalConfig.agencyFilter
          ? (agency_id ?? session.get("agency_id"))
          : undefined,
      },
    );

    const graphQLBody = {
      query,
    } as any;

    const response = await httpGraphQLAPI.post<{
      data: { purchase_orders: PurchaseOrderGraphQL[] };
      errors?: {
        message: string;
        extensions: { path: string; code: string };
      }[];
    }>("", graphQLBody, { headers });

    if (response.data.errors) {
      throw new Error(response.data.errors.map((x) => x.message).join(";"));
    }

    //============ Aplicación de filtros
    let responseData: PurchaseOrderGraphQL[] =
      response.data.data.purchase_orders;

    if (
      finalConfig.onlyWithShipmentToMyAgency &&
      finalConfig.withShipmentPurchaseOrders
    ) {
      responseData = response.data?.data?.purchase_orders.filter((x) =>
        x.shipment_purchase_orders.some(
          (y) =>
            y.shipment.agency_to_id?.toString() == session.get("agency_id"),
        ),
      );
    }

    if (
      finalConfig.onlyWithLotStocksToMyAgency &&
      finalConfig.withLots &&
      finalConfig.withLotStocks
    ) {
      responseData = responseData.map((x) => {
        x.lots = x.lots.map((y) => {
          y.lot_stocks = y.lot_stocks.filter(
            (z) => z.agency_id == session.get("agency_id"),
          );
          return y;
        });
        return x;
      });
    }

    //Esto se aplica porque hay veces que hay mas de un lote,
    //esto se debe a que en el momento que se hace una actualización sobre
    //una orden de compra, se crea una recepción nueva lo que genera también un nuevo lote.
    if (finalConfig.onlyFirstLot) {
      responseData = responseData.map((x) => {
        if (x.lots.length > 0) {
          x.lots = [x.lots[0]];
        }
        return x;
      });
    }

    return responseData;
  });
};

/**
 * deletePurchaseOrder
 * @param headers
 * @param id
 * @returns
 */
export const deletePurchaseOrder = (
  headers: any,
  id: string | number,
): Promise<AxiosUtilsResponse<boolean>> => {
  return handlePossibleAxiosErrors(async () => {
    await httpZauru.delete(
      `/purchases/purchase_orders/${id}.json?destroy=true`,
      { headers },
    );

    return true;
  });
};

/**
 * getPurchaseOrderByIdNumber
 * @param session
 * @param idNumber
 * @returns
 */
export const getPurchasesOrderByIdNumber = (
  session: Session,
  id_number: string,
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);

    const response = await httpGraphQLAPI.post<{
      data: { purchase_orders: PurchaseOrderGraphQL[] };
      errors?: {
        message: string;
        extensions: { path: string; code: string };
      }[];
    }>(
      "",
      {
        query: getPurchaseOrderByIdNumberStringQuery(id_number),
      },
      { headers },
    );

    if (response.data.errors) {
      throw new Error(response.data.errors.map((x) => x.message).join(";"));
    }

    if (!response?.data?.data.purchase_orders) {
      return [];
    }

    return response.data?.data?.purchase_orders;
  });
};

/**
 * OCs de uno o más consolidados con el item facturado en cada línea.
 * La entidad es la de `session`; para otra entidad usar `withSelectedEntity`.
 */
export const getPurchaseOrdersByConsolidateIds = (
  session: Session,
  consolidateIds: Array<number | string>,
): Promise<AxiosUtilsResponse<PurchaseOrderGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const ids = [
      ...new Set(
        consolidateIds
          .map((id) => Number(id))
          .filter((id) => Number.isFinite(id) && id > 0),
      ),
    ];
    if (ids.length === 0) return [];

    const headers = await getGraphQLAPIHeaders(session);
    const collected: PurchaseOrderGraphQL[] = [];
    for (let index = 0; index < ids.length; index += GRAPHQL_ID_CHUNK) {
      const chunk = ids.slice(index, index + GRAPHQL_ID_CHUNK);
      const response = await httpGraphQLAPI.post<{
        data?: { purchase_orders?: PurchaseOrderGraphQL[] };
        errors?: { message: string }[];
      }>(
        "",
        { query: getPurchaseOrdersByConsolidateIdsStringQuery(chunk) },
        { headers },
      );
      if (response.data?.errors?.length) {
        throw new Error(
          response.data.errors.map((error) => error.message).join(";"),
        );
      }
      collected.push(...(response.data?.data?.purchase_orders ?? []));
    }
    return collected;
  });
};

const printSelectionIds = (ids: Array<number | string>): number[] => [
  ...new Set(
    ids.map((id) => Number(id)).filter((id) => Number.isFinite(id) && id > 0),
  ),
];

/**
 * POST /purchases/purchase_orders/gen_print_selected.json
 * Impresión masiva de las órdenes indicadas, en orden. Pueden ser de varias
 * entidades; no depende de la entidad seleccionada del usuario.
 */
export const generatePurchaseOrdersPDFByIds = (
  headers: any,
  body: GenerateSelectedPurchaseOrdersPDFBody,
): Promise<AxiosUtilsResponse<GeneratedPurchaseOrdersPDFResult>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.post<GeneratedPurchaseOrdersPDFResult>(
      "/purchases/purchase_orders/gen_print_selected.json",
      {
        ids: printSelectionIds(body.ids),
        print_template: body.print_template,
      },
      { headers },
    );
    return response.data;
  });
};

/** GET /purchases/purchase_orders/check_print_all.json */
export const getPurchaseOrdersPDFResult = (
  headers: any,
  params: { zid: number | string; entity_id: number | string },
): Promise<AxiosUtilsResponse<PDFResult>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.get<PDFResult>(
      "/purchases/purchase_orders/check_print_all.json",
      { headers, params },
    );
    return response.data;
  });
};

/**
 * GET /purchases/purchase_orders/download_pdf_selected
 * PDF de pocas órdenes (máx. 50), generado en la misma petición.
 */
export const downloadPurchaseOrdersPDF = (
  headers: any,
  body: GenerateSelectedPurchaseOrdersPDFBody,
): Promise<AxiosUtilsResponse<ArrayBuffer>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.get<ArrayBuffer>(
      "/purchases/purchase_orders/download_pdf_selected",
      {
        headers,
        params: {
          ids: printSelectionIds(body.ids),
          print_template: body.print_template,
        },
        responseType: "arraybuffer",
      },
    );
    return response.data;
  });
};
