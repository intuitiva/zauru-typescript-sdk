import { AxiosUtilsResponse, BookingWriteResponse, InsertBookingBody, ShipmentGraphQL } from "@zauru-sdk/types";
import { Session } from "@remix-run/node";
/** Crea una reserva en Baculo y devuelve el envío con sus movimientos. */
export declare function insertBookings(headers: any, body: Partial<InsertBookingBody>, temp_purchase_order_id?: string): Promise<AxiosUtilsResponse<BookingWriteResponse>>;
/**
 * updateBooking
 * PUT /inventories/bookings/:id.json — includes booking_image when present.
 */
export declare function updateBooking(headers: any, body: Partial<InsertBookingBody> & {
    id: number | string;
}): Promise<AxiosUtilsResponse<BookingWriteResponse>>;
/**
 * getDeliveryByBooking
 * @param headers
 * @param shipment_id
 * @returns
 */
export declare const getDeliveryByBooking: (headers: any, shipment_id: string | number) => Promise<AxiosUtilsResponse<BookingWriteResponse>>;
/**
 * getBookings
 * @param headers
 * @returns
 */
export declare const getBookings: (session: Session, wheres?: string[]) => Promise<AxiosUtilsResponse<ShipmentGraphQL[]>>;
/**
 * getBookings
 * @param headers
 * @returns
 */
export declare const getBooking: (headers: any, booking_id: string) => Promise<AxiosUtilsResponse<ShipmentGraphQL>>;
/**
 * getBookingByPurchaseOrderAndReference
 * Returns the first non-voided, non-returned shipment linked to the PO
 * with the given reference, or null when none exists.
 */
export declare const getBookingByPurchaseOrderAndReference: (session: Session, purchaseOrderId: number | string, reference: string) => Promise<AxiosUtilsResponse<ShipmentGraphQL | null>>;
