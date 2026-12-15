import type { Session } from "@remix-run/node";
import { handlePossibleAxiosErrors } from "@zauru-sdk/common";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import { getAgenciesStringQuery } from "@zauru-sdk/graphql";
import type {
  AgencyGraphQL,
  AgencyWriteResponse,
  AxiosUtilsResponse,
} from "@zauru-sdk/types";
import { getGraphQLAPIHeaders } from "../common.js";
import { httpZauru } from "./httpZauru.js";

/**
 * getAgencies
 * @param headers
 * @returns
 */
export async function getAgencies(
  session: Session
): Promise<AxiosUtilsResponse<AgencyGraphQL[]>> {
  return handlePossibleAxiosErrors(async () => {
    const headers = await getGraphQLAPIHeaders(session);
    const response = await httpGraphQLAPI.post<{
      data: { agencies: AgencyGraphQL[] };
    }>(
      ``,
      {
        query: getAgenciesStringQuery,
      },
      {
        headers,
      }
    );

    return response.data?.data.agencies;
  });
}

/**
 * createAgency
 * Creates a new agency via Zauru REST API.
 * Used to auto-provision a virtual agency for clients that don't have one yet.
 * @param headers - Auth headers (from getHeaders)
 * @param body - Agency attributes
 * @returns AxiosUtilsResponse with the created agency
 */
export const createAgency = async (
  headers: any,
  body: {
    name: string;
    virtual?: boolean;
    active?: boolean;
    warehouse?: boolean;
    point_of_sale?: boolean;
    ecommerce?: boolean;
    quote?: boolean;
    contact?: string;
    phone?: string;
    address_line_1?: string;
    city_name?: string;
    notes?: string;
    agency_category_id?: number;
  }
): Promise<AxiosUtilsResponse<AgencyWriteResponse>> => {
  return handlePossibleAxiosErrors(async () => {
    const response = await httpZauru.post<AgencyWriteResponse>(
      `/settings/agencies.json`,
      {
        agency: {
          name: body.name,
          virtual: body.virtual ?? true,
          active: body.active ?? true,
          warehouse: body.warehouse ?? false,
          point_of_sale: body.point_of_sale ?? false,
          ecommerce: body.ecommerce,
          quote: body.quote,
          contact: body.contact,
          phone: body.phone,
          address_line_1: body.address_line_1,
          city_name: body.city_name,
          notes: body.notes,
          agency_category_id: body.agency_category_id,
        },
      },
      { headers }
    );

    return response.data;
  });
};
