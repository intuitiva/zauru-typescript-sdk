import { arrayToObject, handlePossibleAxiosErrors } from "@zauru-sdk/common";
import {
  AxiosUtilsResponse,
  BookingWriteResponse,
  InsertBookingBody,
  ShipmentGraphQL,
} from "@zauru-sdk/types";
import { httpZauru } from "./httpZauru.js";
import { getGraphQLAPIHeaders } from "../common.js";
import { Session } from "@remix-run/node";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import {
  getBookingByPurchaseOrderAndReferenceStringQuery,
  getShipmentsStringQuery,
} from "@zauru-sdk/graphql";

function postBooking<T>(
  headers: any,
  body: Partial<InsertBookingBody>,
  temp_purchase_order_id?: string
): Promise<AxiosUtilsResponse<T>> {
  return handlePossibleAxiosErrors(async () => {
    const sendBody: any = {
      shipment: {
        ...body,
        movements_attributes: arrayToObject(body.movements),
      },
    };

    delete sendBody.shipment.movements;

    if (temp_purchase_order_id) {
      sendBody[`temp_purchase_order_id`] = `${temp_purchase_order_id}`;
    }

    const response = await httpZauru.post<T>(
      `/inventories/bookings.json`,
      sendBody,
      {
        headers,
      }
    );

    return response.data;
  });
}

/** Crea una reserva en Baculo y devuelve el envío con sus movimientos. */
export function createBooking(
  headers: any,
  body: Partial<InsertBookingBody>,
  temp_purchase_order_id?: string,
): Promise<AxiosUtilsResponse<BookingWriteResponse>> {
  return postBooking(headers, body, temp_purchase_order_id);
}

export function insertBookings(
  headers: any,
  body: Partial<InsertBookingBody>,
  temp_purchase_order_id?: string,
): Promise<AxiosUtilsResponse<ShipmentGraphQL>> {
  return postBooking(headers, body, temp_purchase_order_id);
}

/**
 * getDeliveryByBooking
 * @param headers
 * @param shipment_id
 * @returns
 */
export const getDeliveryByBooking = async (
  headers: any,
  shipment_id: string | number,
): Promise<AxiosUtilsResponse<BookingWriteResponse>> => {
  return handlePossibleAxiosErrors(async () => {
    if (!shipment_id) {
      throw new Error("No hay un shipment_id, en getDeliveryByBooking");
    }

    const response = await httpZauru.get<BookingWriteResponse>(
      `/inventories/bookings/${shipment_id}/deliver.json`,
      {
        headers,
        data: {
          id: shipment_id,
        },
      }
    );

    return response.data;
  });
};

/**
 * getBookings
 * @param headers
 * @returns
 */
export const getBookings = async (
  session: Session,
  wheres: string[] = []
): Promise<AxiosUtilsResponse<ShipmentGraphQL[]>> => {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);

    const response = await httpGraphQLAPI.post<{
      data: { shipments: ShipmentGraphQL[] };
      errors?: {
        message: string;
        extensions: { path: string; code: string };
      }[];
    }>(
      "",
      {
        query: getShipmentsStringQuery({
          wheres: [...wheres, "delivered: {_eq: false}"],
        }),
      },
      { headers }
    );

    if (response.data.errors) {
      throw new Error(response.data.errors.map((x) => x.message).join(";"));
    }

    const registers = response?.data?.data?.shipments;

    return registers;
  });
};

/**
 * getBookings
 * @param headers
 * @returns
 */
export const getBooking = async (
  headers: any,
  booking_id: string
): Promise<AxiosUtilsResponse<ShipmentGraphQL>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.get<any>(
      `/inventories/bookings/${booking_id}.json`,
      {
        headers,
      }
    );

    return response.data;
  });
};

/**
 * getBookingByPurchaseOrderAndReference
 * Returns the first non-voided, non-returned shipment linked to the PO
 * with the given reference, or null when none exists.
 */
export const getBookingByPurchaseOrderAndReference = async (
  session: Session,
  purchaseOrderId: number | string,
  reference: string
): Promise<AxiosUtilsResponse<ShipmentGraphQL | null>> => {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);

    const response = await httpGraphQLAPI.post<{
      data: {
        purchase_orders: {
          shipment_purchase_orders: { shipment: ShipmentGraphQL }[];
        }[];
      };
      errors?: {
        message: string;
        extensions: { path: string; code: string };
      }[];
    }>(
      "",
      {
        query: getBookingByPurchaseOrderAndReferenceStringQuery(
          purchaseOrderId,
          reference
        ),
      },
      { headers }
    );

    if (response.data.errors) {
      throw new Error(response.data.errors.map((x) => x.message).join(";"));
    }

    return (
      response.data?.data?.purchase_orders?.[0]?.shipment_purchase_orders?.[0]
        ?.shipment ?? null
    );
  });
};
