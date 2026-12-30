import type { Session } from "@remix-run/node";
import { AxiosUtilsResponse, BookingWriteResponse, ShipmentGraphQL } from "@zauru-sdk/types";
/**
 * getShipments
 */
export declare function getShipments(session: Session, config: {
    id?: string | number;
    agency_to_id?: string | number | number[];
    agency_from_id?: string | number | number[];
    suffix?: string;
    id_number?: string;
    id_number_not_null?: boolean;
    id_number_not_empty?: boolean;
    withMovementLots?: boolean;
    withMovements?: boolean;
    memoILike?: string;
    voided?: boolean;
    delivered?: boolean;
    shipped?: boolean;
    returned?: boolean;
    withPurchaseOrdersByShipmentReference?: boolean;
    limit?: number;
    plannedShippingDateRange?: {
        startDate: string;
        endDate: string;
    };
    plannedDeliveryDateRange?: {
        startDate: string;
        endDate: string;
    };
}): Promise<AxiosUtilsResponse<ShipmentGraphQL[]>>;
/** Confirma la entrega. Con `returnShipment` devuelve el estado final guardado. */
export declare function receiveShipment_booking(headers: any, id: string | number, options: {
    returnShipment: true;
}): Promise<AxiosUtilsResponse<BookingWriteResponse>>;
export declare function receiveShipment_booking(headers: any, id: string | number): Promise<AxiosUtilsResponse<boolean>>;
export declare function receiveTransit(headers: any, body: Partial<ShipmentGraphQL>): Promise<AxiosUtilsResponse<true | {
    stocks?: unknown[];
}>>;
/**
 * despacharShipment_booking
 * Esta función cambia el atributo 'shipment' de los envíos a 'true', lo que indica que el envío está en tránsito.
 * Esto es utilizado para marcar los envíos que necesitan ser entregados en las tablas como "En tránsito".
 * @param headers
 * @param id
 * @returns
 */
export declare function despacharShipment_booking(headers: any, id: string | number): Promise<AxiosUtilsResponse<boolean>>;
/**
 * deleteShipment_booking
 * Esta función se utiliza para cancelar una Reservación, cancelando un shipment que todavía no ha sido puesto en tránsito ni entregado. Está cancelando prácticamente la primera fase, el borrador.
 * @param headers
 * @param id
 * @returns
 */
export declare function deleteShipment_booking(headers: any, id: string | number): Promise<AxiosUtilsResponse<boolean>>;
