import { getGraphQLAPIHeaders, getVariablesByName } from "../common.js";
import { arrayToObject, handlePossibleAxiosErrors } from "@zauru-sdk/common";
import { getDischargeByIdStringQuery, getDischargeDetailsByPurchaseOrderIdsStringQuery, getDischargeMethodsStringQuery, getDischargesByReferenceStringQuery, getDischargesByReceiptsQuery, } from "@zauru-sdk/graphql";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import { httpZauru } from "./httpZauru.js";
/**
 *
 * @param headers
 * @returns
 */
export const createDischarge = async (session, headers, body) => {
    return handlePossibleAxiosErrors(async () => {
        const { id_check_discharge_method } = await getVariablesByName(headers, session, ["id_check_discharge_method"]);
        body.discharge.discharge_method_id = id_check_discharge_method;
        const response = await httpZauru.post(`/purchases/discharges.json`, body, {
            headers,
        });
        return response.data;
    });
};
/**
 * POST /purchases/discharges.json
 * Generic Baculo create. Does not overwrite discharge_method_id from webapp vars.
 */
export const createDischargeFromDetails = async (headers, body) => {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpZauru.post(`/purchases/discharges.json`, {
            discharge: {
                payee_id: body.payee_id,
                date: body.date,
                discharge_method_id: body.discharge_method_id,
                reference: body.reference,
                receipt: body.receipt,
                memo: body.memo,
                discharge_details_attributes: arrayToObject(body.details.map((detail) => ({
                    purchase_order_id: detail.purchase_order_id,
                    amount: detail.amount.toFixed(2),
                }))),
            },
        }, { headers });
        return response.data;
    });
};
/**
 * DELETE /purchases/discharges/:id.json — voids the discharge and restores PO dues.
 */
export const deleteDischarge = async (headers, id) => {
    return handlePossibleAxiosErrors(async () => {
        await httpZauru.delete(`/purchases/discharges/${id}.json`, { headers });
        return true;
    });
};
const fetchDischargeById = async (graphqlHeaders, id) => {
    const response = await httpGraphQLAPI.post("", { query: getDischargeByIdStringQuery(id) }, { headers: graphqlHeaders });
    if (response.data?.errors?.length) {
        throw new Error(response.data.errors.map((error) => error.message).join(";"));
    }
    const discharge = response.data?.data?.discharges?.[0];
    if (!discharge) {
        throw new Error("No se encontró ningún desembolso con este id: " + id);
    }
    return discharge;
};
/**
 * getDischarge
 * GraphQL `discharges` by id (receipt, reference, memo).
 * @param session
 * @param id
 */
export async function getDischarge(session, id) {
    return handlePossibleAxiosErrors(async () => {
        const headers = await getGraphQLAPIHeaders(session);
        return fetchDischargeById(headers, id);
    });
}
/**
 * Igual que `getDischarge`, con headers GraphQL de la entidad
 * seleccionada (ver `withSelectedEntity`).
 */
export const getDischargeWithGraphQLHeaders = (graphqlHeaders, id) => {
    return handlePossibleAxiosErrors(async () => fetchDischargeById(graphqlHeaders, id));
};
/**
 * PUT /purchases/discharges/:id.json
 * Shallow update: receipt, reference, memo. Does not touch details or amounts.
 */
export const updateDischarge = async (headers, id, body) => {
    return handlePossibleAxiosErrors(async () => {
        await httpZauru.put(`/purchases/discharges/${id}.json`, { discharge: body }, { headers });
        return true;
    });
};
/**
 * POST /purchases/discharges/gen_print_selected.json
 * Mass-print the given discharge ids, preserving order.
 */
export const generateDischargesPDFByIds = async (headers, session, body) => {
    return handlePossibleAxiosErrors(async () => {
        let printTemplate = body.print_template;
        if (printTemplate == null || printTemplate === "") {
            const { discharge_template_id } = await getVariablesByName(headers, session, ["discharge_template_id"]);
            printTemplate = discharge_template_id;
        }
        const ids = [
            ...new Set((body.ids ?? [])
                .map((id) => Number(id))
                .filter((id) => Number.isFinite(id) && id > 0)),
        ];
        const response = await httpZauru.post("/purchases/discharges/gen_print_selected.json", { ids, print_template: printTemplate }, { headers });
        return response.data;
    });
};
/**
 * getDischargePDFResult
 * @param headers
 * @param zid
 * @returns
 */
export const getDischargePDFResult = async (headers, zid) => {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpZauru.get("purchases/discharges/check_print_all", {
            headers,
            params: { zid },
        });
        return response.data;
    });
};
const dischargeDetailsFromRestPurchaseOrder = (purchaseOrder) => (purchaseOrder.discharge_details ?? []).map((detail) => ({
    id: Number(detail.id),
    amount: Number(detail.amount ?? 0),
    exchange_amount: detail.exchange_amount ?? null,
    purchase_order_id: Number(detail.purchase_order_id ?? purchaseOrder.id),
    discharge_id: Number(detail.discharge_id ?? detail.discharge?.id ?? 0),
    discharge: detail.discharge,
}));
export const getDischargeDetailsByPurchaseOrderIds = (session, restHeaders, purchaseOrderIds) => {
    return handlePossibleAxiosErrors(async () => {
        const ids = [
            ...new Set(purchaseOrderIds
                .map((id) => Number(id))
                .filter((id) => Number.isFinite(id) && id > 0)),
        ];
        if (ids.length === 0) {
            return [];
        }
        try {
            const graphqlHeaders = await getGraphQLAPIHeaders(session);
            const collected = [];
            const chunkSize = 200;
            for (let index = 0; index < ids.length; index += chunkSize) {
                const chunk = ids.slice(index, index + chunkSize);
                const response = await httpGraphQLAPI.post("", {
                    query: getDischargeDetailsByPurchaseOrderIdsStringQuery(chunk),
                }, { headers: graphqlHeaders });
                if (response.data?.errors?.length) {
                    throw new Error(response.data.errors.map((error) => error.message).join(";"));
                }
                collected.push(...(response.data?.data?.discharge_details ?? []));
            }
            return collected;
        }
        catch {
            const collected = [];
            for (const id of ids) {
                const response = await httpZauru.get(`/purchases/purchase_orders/${id}.json`, { headers: restHeaders });
                collected.push(...dischargeDetailsFromRestPurchaseOrder(response.data));
            }
            return collected;
        }
    });
};
/**
 * Métodos de egreso activos de la entidad seleccionada.
 * @param graphqlHeaders headers GraphQL de la entidad (ver `withSelectedEntity`).
 */
export const getDischargeMethodsWithGraphQLHeaders = (graphqlHeaders) => {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpGraphQLAPI.post("", { query: getDischargeMethodsStringQuery }, { headers: graphqlHeaders });
        if (response.data?.errors?.length) {
            throw new Error(response.data.errors.map((error) => error.message).join(";"));
        }
        return response.data?.data?.discharge_methods ?? [];
    });
};
/**
 * Primer descargo no anulado con esa referencia; sirve para no duplicarlo.
 * @param graphqlHeaders headers GraphQL de la entidad destino.
 */
export const getDischargeByReferenceWithGraphQLHeaders = (graphqlHeaders, reference) => {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpGraphQLAPI.post("", { query: getDischargesByReferenceStringQuery(reference) }, { headers: graphqlHeaders });
        if (response.data?.errors?.length) {
            throw new Error(response.data.errors.map((error) => error.message).join(";"));
        }
        return response.data?.data?.discharges?.[0] ?? null;
    });
};
/** Non-void discharges with the requested cheque receipts in the selected entity. */
export const getDischargesByReceiptsWithGraphQLHeaders = (graphqlHeaders, receipts) => {
    return handlePossibleAxiosErrors(async () => {
        const uniqueReceipts = [...new Set(receipts.map((receipt) => receipt.trim()).filter(Boolean))];
        const discharges = [];
        for (let index = 0; index < uniqueReceipts.length; index += 200) {
            const response = await httpGraphQLAPI.post("", {
                query: getDischargesByReceiptsQuery,
                variables: { receipts: uniqueReceipts.slice(index, index + 200) },
            }, { headers: graphqlHeaders });
            if (response.data.errors?.length || !response.data.data?.discharges) {
                throw new Error(response.data.errors?.map((error) => error.message).join("; ") ||
                    "No se pudo consultar los folios de egreso");
            }
            discharges.push(...response.data.data.discharges);
        }
        return discharges;
    });
};
