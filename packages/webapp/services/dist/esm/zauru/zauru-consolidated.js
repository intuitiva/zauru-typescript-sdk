import { isAxiosError } from "axios";
import { formatDateToUTC, handlePossibleAxiosErrors } from "@zauru-sdk/common";
import { httpZauru } from "./httpZauru.js";
import { getGraphQLAPIHeaders, getVariablesByName } from "../common.js";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import { getConsolidateAccountingStatesStringQuery, getConsolidatesBetweenDatesStringQuery, getEntriesByReceptionIdsStringQuery, } from "@zauru-sdk/graphql";
/**
 *
 * @param headers
 * @returns
 */
export const createConsolidated = async (headers, body) => {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpZauru.post(`/purchases/consolidates/create_for_special_invoice.json`, body, {
            headers,
        });
        return response.data;
    });
};
/**
 * DELETE /purchases/consolidates/:id.json — unlinks POs and deletes the consolidate.
 * A 404 is treated as success (already gone).
 */
function isNotFoundError(error) {
    if (isAxiosError(error) && error.response?.status === 404)
        return true;
    const message = error instanceof Error ? error.message : String(error);
    return /\bHTTP 404\b/.test(message);
}
export const deleteConsolidated = async (headers, id) => {
    return handlePossibleAxiosErrors(async () => {
        try {
            await httpZauru.delete(`/purchases/consolidates/${id}.json`, { headers });
        }
        catch (error) {
            if (isNotFoundError(error)) {
                return true;
            }
            throw error;
        }
        return true;
    });
};
/**
 * generateConsolidatePDF
 * @param headers
 * @param body
 */
export const generateConsolidatePDF = async (headers, session, body) => {
    return handlePossibleAxiosErrors(async () => {
        const { consolidated_template_id } = await getVariablesByName(headers, session, ["consolidated_template_id"]);
        body.print_template = consolidated_template_id;
        const response = await httpZauru.post("/purchases/consolidates/gen_print_all.json", body, { headers });
        return response.data;
    });
};
/**
 * getConsolidatedPDFResult
 * @param headers
 * @param zid
 * @returns
 */
export const getConsolidatedPDFResult = async (headers, zid) => {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpZauru.get("purchases/consolidates/check_print_all", {
            headers,
            params: { zid },
        });
        return response.data;
    });
};
/**
 *
 * @param session
 * @param dates
 * @returns
 */
export const getConsolidatesBetweenDates = async (session, dates) => {
    return handlePossibleAxiosErrors(async () => {
        const headers = await getGraphQLAPIHeaders(session);
        const response = await httpGraphQLAPI.post("", {
            query: getConsolidatesBetweenDatesStringQuery(formatDateToUTC(dates.startDate), formatDateToUTC(dates.endDate)),
        }, { headers });
        if (response.data.errors) {
            throw new Error(response.data.errors.map((x) => x.message).join(";"));
        }
        if (!response?.data?.data.consolidates) {
            return [];
        }
        return response.data?.data.consolidates;
    });
};
/**
 * Estado contable de consolidados: si tienen partida y qué partidas de
 * recepción siguen vivas. Sirve para detectar los que quedaron a medias.
 */
export const getConsolidateAccountingStates = async (session, consolidateIds) => {
    return handlePossibleAxiosErrors(async () => {
        const headers = await getGraphQLAPIHeaders(session);
        const query = async (text) => {
            const response = await httpGraphQLAPI.post("", { query: text }, { headers });
            if (response.data.errors?.length || !response.data.data) {
                throw new Error(response.data.errors?.map((x) => x.message).join(";") ||
                    "GraphQL sin datos");
            }
            return response.data.data;
        };
        const { consolidates } = await query(getConsolidateAccountingStatesStringQuery(consolidateIds));
        const receptionIds = consolidates.flatMap((row) => row.purchase_orders.flatMap((po) => po.receptions.map((r) => r.id)));
        const entries = receptionIds.length
            ? (await query(getEntriesByReceptionIdsStringQuery(receptionIds))).entries
            : [];
        return consolidates.map((row) => {
            const ownReceptions = new Set(row.purchase_orders.flatMap((po) => po.receptions.map((r) => r.id)));
            return {
                id: row.id,
                name: row.name,
                created_at: row.created_at,
                electronic_tax_document: row.electronic_tax_document,
                entry_id: row.entry_consolidates[0]?.entry_id ?? null,
                purchase_order_ids: row.purchase_orders.map((po) => po.id),
                total: row.purchase_orders.reduce((sum, po) => sum + Number(po.total ?? 0), 0),
                reception_entries: entries
                    .filter((entry) => ownReceptions.has(entry.reception_id))
                    .map(({ id, zid, amount }) => ({ id, zid, amount })),
            };
        });
    });
};
