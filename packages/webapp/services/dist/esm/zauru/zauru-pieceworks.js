import { isAxiosError } from "axios";
import { arrayToObject, handlePossibleAxiosErrors } from "@zauru-sdk/common";
import { httpZauru } from "./httpZauru.js";
function toPieceworkPayload(body) {
    const { piecework_details, ...piecework } = body;
    return {
        piecework: {
            ...piecework,
            ...(piecework_details
                ? {
                    piecework_details_attributes: arrayToObject(piecework_details),
                }
                : {}),
        },
    };
}
/**
 * GET /payroll/unpaid_pieceworks.json — destajos sin pagar, opcionalmente de una agencia.
 */
export async function getUnpaidPieceworks(headers, filters = {}) {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpZauru.get(`/payroll/unpaid_pieceworks.json`, { headers, params: filters });
        return response.data.pieceworks;
    });
}
/**
 * GET /payroll/unpaid_pieceworks/:id.json — destajo con sus `piecework_details`.
 */
export async function getPiecework(headers, id) {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpZauru.get(`/payroll/unpaid_pieceworks/${id}.json`, { headers });
        return response.data;
    });
}
/**
 * POST /payroll/unpaid_pieceworks.json
 */
export async function createPiecework(headers, body) {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpZauru.post(`/payroll/unpaid_pieceworks.json`, toPieceworkPayload(body), { headers });
        return response.data;
    });
}
/**
 * PATCH /payroll/unpaid_pieceworks/:id.json
 */
export async function updatePiecework(headers, id, body) {
    return handlePossibleAxiosErrors(async () => {
        const response = await httpZauru.patch(`/payroll/unpaid_pieceworks/${id}.json`, toPieceworkPayload(body), { headers });
        return response.data;
    });
}
/**
 * DELETE /payroll/unpaid_pieceworks/:id.json — un 404 cuenta como éxito (ya no existe).
 */
export async function deletePiecework(headers, id) {
    return handlePossibleAxiosErrors(async () => {
        try {
            await httpZauru.delete(`/payroll/unpaid_pieceworks/${id}.json`, {
                headers,
            });
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            const notFound = (isAxiosError(error) && error.response?.status === 404) ||
                /\bHTTP 404\b/.test(message);
            if (!notFound)
                throw error;
        }
        return true;
    });
}
