import { handlePossibleAxiosErrors } from "@zauru-sdk/common";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import { getAgenciesStringQuery } from "@zauru-sdk/graphql";
import { getGraphQLAPIHeaders } from "../common.js";
import { httpZauru } from "./httpZauru.js";
/**
 * getAgencies
 * @param headers
 * @returns
 */
export async function getAgencies(session) {
    return handlePossibleAxiosErrors(async () => {
        const headers = await getGraphQLAPIHeaders(session);
        const response = await httpGraphQLAPI.post(``, {
            query: getAgenciesStringQuery,
        }, {
            headers,
        });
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
export const createAgency = async (headers, body) => {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpZauru.post(`/settings/agencies.json`, {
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
        }, { headers });
        return response.data;
    });
};
