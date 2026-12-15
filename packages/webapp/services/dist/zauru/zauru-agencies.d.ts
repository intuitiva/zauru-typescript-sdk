import type { Session } from "@remix-run/node";
import type { AgencyGraphQL, AgencyWriteResponse, AxiosUtilsResponse } from "@zauru-sdk/types";
/**
 * getAgencies
 * @param headers
 * @returns
 */
export declare function getAgencies(session: Session): Promise<AxiosUtilsResponse<AgencyGraphQL[]>>;
/**
 * createAgency
 * Creates a new agency via Zauru REST API.
 * Used to auto-provision a virtual agency for clients that don't have one yet.
 * @param headers - Auth headers (from getHeaders)
 * @param body - Agency attributes
 * @returns AxiosUtilsResponse with the created agency
 */
export declare const createAgency: (headers: any, body: {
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
}) => Promise<AxiosUtilsResponse<AgencyWriteResponse>>;
