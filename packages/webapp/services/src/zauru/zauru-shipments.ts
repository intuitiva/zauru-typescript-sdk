import type { Session } from "@remix-run/node";
import { arrayToObject, handlePossibleAxiosErrors } from "@zauru-sdk/common";
import { AxiosUtilsResponse, BookingWriteResponse, ShipmentGraphQL } from "@zauru-sdk/types";
import { getGraphQLAPIHeaders } from "../common.js";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import { getShipmentsStringQuery } from "@zauru-sdk/graphql";
import { httpZauru } from "./httpZauru.js";
import { getDeliveryByBooking } from "./zauru-bookings.js";

/**
 * getShipments
 */
export async function getShipments(
  session: Session,
  config: {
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
  },
): Promise<AxiosUtilsResponse<ShipmentGraphQL[]>> {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);

    const query = getShipmentsStringQuery({
      ...config,
      agency_to_id: Array.isArray(config.agency_to_id)
        ? config.agency_to_id.map(Number)
        : config.agency_to_id
          ? Number(config.agency_to_id)
          : undefined,
      agency_from_id: Array.isArray(config.agency_from_id)
        ? config.agency_from_id.map(Number)
        : config.agency_from_id
          ? Number(config.agency_from_id)
          : undefined,
    });

    const response = await httpGraphQLAPI.post<{
      data: { shipments: ShipmentGraphQL[] };
      errors?: {
        message: string;
        extensions: { path: string; code: string };
      }[];
    }>(
      "",
      {
        query,
      },
      { headers },
    );

    if (response.data.errors) {
      throw new Error(response.data.errors.map((x) => x.message).join(";"));
    }

    const registers = response?.data?.data?.shipments;

    return registers;
  });
}

/** Confirma la entrega. Con `returnShipment` devuelve el estado final guardado. */
export async function receiveShipment_booking(
  headers: any,
  id: string | number,
  options: { returnShipment: true },
): Promise<AxiosUtilsResponse<BookingWriteResponse>>;
export async function receiveShipment_booking(
  headers: any,
  id: string | number,
): Promise<AxiosUtilsResponse<boolean>>;
export async function receiveShipment_booking(
  headers: any,
  id: string | number,
  options?: { returnShipment: true },
): Promise<AxiosUtilsResponse<BookingWriteResponse | boolean>> {
  const response = await getDeliveryByBooking(headers, id);
  if (options?.returnShipment || response.error) return response;
  return { ...response, data: true };
}

export async function receiveTransit(
  headers: any,
  body: Partial<ShipmentGraphQL>,
): Promise<AxiosUtilsResponse<true | BookingWriteResponse>> {
  return handlePossibleAxiosErrors(async () => {
    const sendBody: any = {
      shipment: {
        ...body,
        movements_attributes: arrayToObject(body.movements),
      },
    };

    delete sendBody.shipment.movements;

    const response = await httpZauru.put<any>(
      `/inventories/transits/${body.id}.json`,
      sendBody,
      {
        headers,
      },
    );

    // Zauru devuelve el envío con sus existencias; una versión anterior responde vacío.
    return response.data || true;
  });
}

/**
 * despacharShipment_booking
 * Esta función cambia el atributo 'shipment' de los envíos a 'true', lo que indica que el envío está en tránsito.
 * Esto es utilizado para marcar los envíos que necesitan ser entregados en las tablas como "En tránsito".
 * @param headers
 * @param id
 * @returns
 */
export async function despacharShipment_booking(
  headers: any,
  id: string | number,
): Promise<AxiosUtilsResponse<boolean>> {
  return handlePossibleAxiosErrors(async () => {
    await httpZauru.get<any>(`/inventories/bookings/${id}/ship`, { headers });

    return true;
  });
}

/**
 * deleteShipment_booking
 * Esta función se utiliza para cancelar una Reservación, cancelando un shipment que todavía no ha sido puesto en tránsito ni entregado. Está cancelando prácticamente la primera fase, el borrador.
 * @param headers
 * @param id
 * @returns
 */
export async function deleteShipment_booking(
  headers: any,
  id: string | number,
): Promise<AxiosUtilsResponse<boolean>> {
  return handlePossibleAxiosErrors(async () => {
    await httpZauru.delete<any>(
      `/inventories/bookings/${id}.json?destroy=true`,
      {
        headers,
      },
    );
    return true;
  });
}
