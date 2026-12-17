import {
  arrayToObject,
  handlePossibleAxiosErrors,
  zauruRequestBody,
} from "@zauru-sdk/common";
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

/** Crea una reserva en Baculo y devuelve el envío con sus movimientos. */
export function insertBookings(
  headers: any,
  body: Partial<InsertBookingBody>,
  temp_purchase_order_id?: string,
): Promise<AxiosUtilsResponse<BookingWriteResponse>> {
  return handlePossibleAxiosErrors(async () => {
    const sendBody: any = {
      shipment: {
        ...body,
        movements_attributes: arrayToObject(body.movements),
      },
    };

    delete sendBody.shipment.movements;
    delete sendBody.shipment.tagging_shipments;
    delete sendBody.shipment.id;
    delete sendBody.shipment.zid;
    delete sendBody.temp_invoice_id;
    if (body.tagging_shipments?.length) {
      sendBody.shipment.tag_ids = [
        "",
        ...body.tagging_shipments.map((x) => `${x.tag_id}`),
      ];
    }

    if (temp_purchase_order_id) {
      sendBody[`temp_purchase_order_id`] = `${temp_purchase_order_id}`;
    }

    // Baculo bookings#create responde 404 a multipart (UnknownFormat). Crear
    // en JSON y adjuntar booking_image en un PUT posterior.
    const bookingImage = sendBody.shipment.booking_image;
    if (bookingImage) {
      delete sendBody.shipment.booking_image;
    }

    const request = zauruRequestBody(sendBody, headers);
    const response = await httpZauru.post<BookingWriteResponse>(
      `/inventories/bookings.json`,
      request.data,
      {
        headers: request.headers,
      }
    );

    const created = response.data;
    if (bookingImage && created?.id) {
      const fileName =
        typeof (bookingImage as File).name === "string"
          ? (bookingImage as File).name
          : "booking.png";
      const form = new FormData();
      form.append(
        "shipment[booking_image]",
        bookingImage as Blob,
        fileName,
      );
      // deliveries#update sube a Cloudinary sin multipart en bookings#create
      // (ese endpoint responde 404 UnknownFormat).
      const url = `${httpZauru.defaults.baseURL}/inventories/deliveries/${created.id}.json?format=json`;
      const attachRes = await fetch(url, {
        method: "PUT",
        headers: {
          "X-User-Email": request.headers?.["X-User-Email"],
          "X-User-Token": request.headers?.["X-User-Token"],
          Accept: "application/json",
        },
        body: form,
      });
      const text = await attachRes.text();
      if (!attachRes.ok) {
        throw new Error(
          `Consigna creada (id ${created.id}) pero falló adjuntar foto: HTTP ${attachRes.status} ${attachRes.statusText} - URL: ${url} - ${text}`,
        );
      }
    }

    return created;
  });
}

/**
 * updateBooking
 * PUT /inventories/bookings/:id.json — includes booking_image when present.
 */
export function updateBooking(
  headers: any,
  body: Partial<InsertBookingBody> & { id: number | string },
): Promise<AxiosUtilsResponse<BookingWriteResponse>> {
  return handlePossibleAxiosErrors(async () => {
    const { id, ...rest } = body;
    const sendBody: any = {
      shipment: {
        ...rest,
        ...(rest.movements
          ? { movements_attributes: arrayToObject(rest.movements) }
          : {}),
      },
    };

    delete sendBody.shipment.movements;
    delete sendBody.shipment.tagging_shipments;
    if (rest.tagging_shipments?.length) {
      sendBody.shipment.tag_ids = [
        "",
        ...rest.tagging_shipments.map((x) => `${x.tag_id}`),
      ];
    }

    const request = zauruRequestBody(sendBody, headers);
    const response = await httpZauru.put<BookingWriteResponse>(
      `/inventories/bookings/${id}.json`,
      request.data,
      {
        headers: request.headers,
      },
    );

    return response.data;
  });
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
