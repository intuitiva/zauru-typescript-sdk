import { arrayToObject, handlePossibleAxiosErrors, zauruRequestBody, } from "@zauru-sdk/common";
import { httpZauru } from "./httpZauru.js";
import { getGraphQLAPIHeaders } from "../common.js";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import { getBookingByPurchaseOrderAndReferenceStringQuery, getShipmentsStringQuery, } from "@zauru-sdk/graphql";
/** Crea una reserva en Baculo y devuelve el envío con sus movimientos. */
export function insertBookings(headers, body, temp_purchase_order_id) {
    return handlePossibleAxiosErrors(async () => {
        const sendBody = {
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
        const request = zauruRequestBody(sendBody, headers);
        const response = await httpZauru.post(`/inventories/bookings.json`, request.data, {
            headers: request.headers,
        });
        return response.data;
    });
}
/**
 * updateBooking
 * PUT /inventories/bookings/:id.json — includes booking_image when present.
 */
export function updateBooking(headers, body) {
    return handlePossibleAxiosErrors(async () => {
        const { id, ...rest } = body;
        const sendBody = {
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
        const response = await httpZauru.put(`/inventories/bookings/${id}.json`, request.data, {
            headers: request.headers,
        });
        return response.data;
    });
}
/**
 * getDeliveryByBooking
 * @param headers
 * @param shipment_id
 * @returns
 */
export const getDeliveryByBooking = async (headers, shipment_id) => {
    return handlePossibleAxiosErrors(async () => {
        if (!shipment_id) {
            throw new Error("No hay un shipment_id, en getDeliveryByBooking");
        }
        const response = await httpZauru.get(`/inventories/bookings/${shipment_id}/deliver.json`, {
            headers,
            data: {
                id: shipment_id,
            },
        });
        return response.data;
    });
};
/**
 * getBookings
 * @param headers
 * @returns
 */
export const getBookings = async (session, wheres = []) => {
    return handlePossibleAxiosErrors(async () => {
        const headers = await getGraphQLAPIHeaders(session);
        const response = await httpGraphQLAPI.post("", {
            query: getShipmentsStringQuery({
                wheres: [...wheres, "delivered: {_eq: false}"],
            }),
        }, { headers });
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
export const getBooking = async (headers, booking_id) => {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpZauru.get(`/inventories/bookings/${booking_id}.json`, {
            headers,
        });
        return response.data;
    });
};
/**
 * getBookingByPurchaseOrderAndReference
 * Returns the first non-voided, non-returned shipment linked to the PO
 * with the given reference, or null when none exists.
 */
export const getBookingByPurchaseOrderAndReference = async (session, purchaseOrderId, reference) => {
    return handlePossibleAxiosErrors(async () => {
        const headers = await getGraphQLAPIHeaders(session);
        const response = await httpGraphQLAPI.post("", {
            query: getBookingByPurchaseOrderAndReferenceStringQuery(purchaseOrderId, reference),
        }, { headers });
        if (response.data.errors) {
            throw new Error(response.data.errors.map((x) => x.message).join(";"));
        }
        return (response.data?.data?.purchase_orders?.[0]?.shipment_purchase_orders?.[0]
            ?.shipment ?? null);
    });
};
