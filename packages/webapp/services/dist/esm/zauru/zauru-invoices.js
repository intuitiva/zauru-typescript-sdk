import { arrayToObject, handlePossibleAxiosErrors, zauruRequestBody, } from "@zauru-sdk/common";
import { getGraphQLAPIHeaders } from "../common.js";
import { httpGraphQLAPI } from "./httpGraphQL.js";
import { getInvoicesByAgencyIdStringQuery, getInvoicesStringQuery, } from "@zauru-sdk/graphql";
import { httpZauru } from "./httpZauru.js";
function uploadFileName(value, fallback) {
    return typeof value?.name === "string"
        ? value.name
        : fallback;
}
/** unpaid_invoices#create responde 404 a multipart; la foto no se guarda en
 *  sales#shallow_update (línea comentada). POS sí sube invoice_image y order_pdf. */
async function attachInvoiceUploads(headers, invoiceId, files, createdAt) {
    const image = files.invoice_image;
    const pdf = files.order_pdf;
    if (!image && !pdf)
        return;
    const form = new FormData();
    if (image) {
        form.append("invoice[invoice_image]", image, uploadFileName(image, "invoice.png"));
    }
    if (pdf) {
        form.append("invoice[order_pdf]", pdf, uploadFileName(pdf, "invoice.pdf"));
    }
    const path = image
        ? `/pos/invoices/${invoiceId}/shallow_update.json?format=json`
        : `/sales/unpaid_invoices/${invoiceId}/shallow_update.json?format=json`;
    if (image) {
        if (!createdAt) {
            throw new Error(`Factura ${invoiceId}: falta created_at para adjuntar la foto (POS shallow_update).`);
        }
        form.append("invoice[created_at]", createdAt);
    }
    const url = `${httpZauru.defaults.baseURL}${path}`;
    const response = await fetch(url, {
        method: "PATCH",
        headers: {
            "X-User-Email": headers?.["X-User-Email"],
            "X-User-Token": headers?.["X-User-Token"],
            Accept: "application/json",
        },
        body: form,
    });
    const text = await response.text();
    if (!response.ok) {
        throw new Error(`Factura creada (id ${invoiceId}) pero falló adjuntar archivos: HTTP ${response.status} ${response.statusText} - URL: ${url} - ${text}`);
    }
    if (!text)
        return;
    try {
        return JSON.parse(text);
    }
    catch {
        return;
    }
}
/**
 * getInvoices
 * Paginated GraphQL read. Pass `lastId` from the previous page's last `id`.
 */
export async function getInvoices(session, filters) {
    return handlePossibleAxiosErrors(async () => {
        const headers = await getGraphQLAPIHeaders(session);
        const response = await httpGraphQLAPI.post("", {
            query: getInvoicesStringQuery(filters),
        }, { headers });
        if (response.data.errors) {
            throw new Error(response.data.errors.map((x) => x.message).join(";"));
        }
        return response.data?.data?.invoices ?? [];
    });
}
/**
 * getInvoicesByAgencyId
 */
export async function getInvoicesByAgencyId(session, id, filters) {
    return handlePossibleAxiosErrors(async () => {
        const headers = await getGraphQLAPIHeaders(session);
        const response = await httpGraphQLAPI.post("", {
            query: getInvoicesByAgencyIdStringQuery(Number(id ?? 0), filters),
        }, { headers });
        if (response.data.errors) {
            throw new Error(response.data.errors.map((x) => x.message).join(";"));
        }
        // Filtrar los registros para obtener sólo los de la versión más alta.
        const registers = response?.data?.data?.invoices.map((x) => {
            const groupedByVersion = x.submission_invoices?.reduce((acc, record) => {
                const zid = record.settings_form_submission?.zid;
                if (!acc[zid]) {
                    acc[zid] = record;
                }
                return acc;
            }, {});
            x.submission_invoices = Object.values(groupedByVersion)?.reverse() ?? [];
            return x;
        });
        return registers;
    });
}
/**
 * createInvoice
 * @param headers
 * @param body
 * @returns
 */
export async function createInvoice(headers, body, sujetaAImpuestos = true) {
    return handlePossibleAxiosErrors(async () => {
        const sendBody = {
            ...body,
            invoice_details_attributes: arrayToObject(body.invoice_details),
            tag_ids: [
                "",
                ...(body.tagging_invoices?.map((x) => `${x.tag_id}`) ?? []),
            ],
            taxable: sujetaAImpuestos,
        };
        if (sendBody.deleted_invoice_details)
            delete sendBody.deleted_invoice_details;
        if (sendBody.__rvfInternalFormId)
            delete sendBody.__rvfInternalFormId;
        if (sendBody.invoice_details)
            delete sendBody.invoice_details;
        if (sendBody.tagging_invoices)
            delete sendBody.tagging_invoices;
        const invoiceImage = sendBody.invoice_image;
        const orderPdf = sendBody.order_pdf;
        if (invoiceImage)
            delete sendBody.invoice_image;
        if (orderPdf)
            delete sendBody.order_pdf;
        const request = zauruRequestBody({ invoice: sendBody }, headers);
        const response = await httpZauru.post(`/sales/unpaid_invoices.json`, request.data, { headers: request.headers });
        const created = response.data;
        if ((invoiceImage || orderPdf) && created?.id) {
            const attached = await attachInvoiceUploads(request.headers ?? headers, created.id, { invoice_image: invoiceImage, order_pdf: orderPdf }, created.created_at);
            return attached ? { ...created, ...attached } : created;
        }
        return created;
    });
}
function unpaidInvoiceWriteBody(body) {
    const sendBody = {
        ...body,
        invoice_details_attributes: arrayToObject(body.invoice_details),
        tag_ids: [
            "",
            ...(body.tagging_invoices?.map((x) => `${x.tag_id}`) ?? []),
        ],
    };
    if (sendBody.deleted_invoice_details)
        delete sendBody.deleted_invoice_details;
    if (sendBody.__rvfInternalFormId)
        delete sendBody.__rvfInternalFormId;
    if (sendBody.invoice_details)
        delete sendBody.invoice_details;
    if (sendBody.tagging_invoices)
        delete sendBody.tagging_invoices;
    if (!body.invoice_details)
        delete sendBody.invoice_details_attributes;
    if (!body.tagging_invoices?.length)
        delete sendBody.tag_ids;
    return sendBody;
}
/**
 * updateInvoice
 * PUT /sales/unpaid_invoices/:id.json — includes invoice_image and order_pdf.
 */
export async function updateInvoice(headers, body) {
    return handlePossibleAxiosErrors(async () => {
        const { id, ...rest } = body;
        const request = zauruRequestBody({ invoice: unpaidInvoiceWriteBody(rest) }, headers);
        const response = await httpZauru.put(`/sales/unpaid_invoices/${id}.json`, request.data, { headers: request.headers });
        return response.data;
    });
}
/**
 * shallowUpdateInvoice
 * PATCH /sales/unpaid_invoices/:id/shallow_update.json
 */
export async function shallowUpdateInvoice(headers, body) {
    return handlePossibleAxiosErrors(async () => {
        const { id, ...rest } = body;
        const sendBody = { ...rest };
        delete sendBody.invoice_details;
        delete sendBody.tagging_invoices;
        delete sendBody.deleted_invoice_details;
        delete sendBody.__rvfInternalFormId;
        const invoiceImage = sendBody.invoice_image;
        const orderPdf = sendBody.order_pdf;
        const createdAt = sendBody.created_at;
        delete sendBody.invoice_image;
        delete sendBody.order_pdf;
        delete sendBody.created_at;
        let updated;
        const hasJsonFields = Object.keys(sendBody).length > 0;
        if (hasJsonFields) {
            const request = zauruRequestBody({ invoice: sendBody }, headers);
            const response = await httpZauru.patch(`/sales/unpaid_invoices/${id}/shallow_update.json`, request.data, { headers: request.headers });
            updated = response.data;
        }
        if (invoiceImage || orderPdf) {
            const attached = await attachInvoiceUploads(headers, id, { invoice_image: invoiceImage, order_pdf: orderPdf }, createdAt);
            if (attached)
                return attached;
        }
        if (!updated) {
            throw new Error("No hay campos para actualizar en shallowUpdateInvoice");
        }
        return updated;
    });
}
/**
 * createInvoiceOrder
 * @param headers
 * @param body
 * @returns
 */
export async function createInvoiceOrder(headers, body, esFactura = false) {
    return handlePossibleAxiosErrors(async () => {
        const sendBody = {
            ...body,
            issued: esFactura, //(false) - Esto lo hace una órden y no una factura
            invoice_details_attributes: arrayToObject(body.invoice_details),
            tag_ids: [
                "",
                ...(body.tagging_invoices?.map((x) => `${x.tag_id}`) ?? []),
            ],
            taxable: esFactura ? 1 : 0,
        };
        if (sendBody.deleted_invoice_details)
            delete sendBody.deleted_invoice_details;
        if (sendBody.__rvfInternalFormId)
            delete sendBody.__rvfInternalFormId;
        if (sendBody.invoice_details)
            delete sendBody.invoice_details;
        if (sendBody.tagging_invoices)
            delete sendBody.tagging_invoices;
        const response = await httpZauru.post(`/sales/orders.json`, { invoice: sendBody }, { headers });
        return response.data;
    });
}
/**
 * updateInvoiceOrder
 * @param headers
 * @param body
 * @returns
 */
export async function updateInvoiceOrder(headers, body) {
    return handlePossibleAxiosErrors(async () => {
        const sendBody = {
            ...body,
            invoice_details_attributes: arrayToObject(body.invoice_details),
        };
        if (sendBody.deleted_invoice_details)
            delete sendBody.deleted_invoice_details;
        if (sendBody.__rvfInternalFormId)
            delete sendBody.__rvfInternalFormId;
        if (sendBody.invoice_details)
            delete sendBody.invoice_details;
        const response = await httpZauru.patch(`/sales/orders/${body.id}.json`, { invoice: sendBody }, { headers });
        return response.data;
    });
}
/**
 * deleteInvoice
 * @param headers
 * @param body
 */
export async function deleteInvoiceOrder(headers, id) {
    return handlePossibleAxiosErrors(async () => {
        await httpZauru.get(`/sales/orders/${id}/void`, {
            headers,
        });
        return true;
    });
}
/**
 * REGISTROS DE POS
 */
/**
 * createInvoicePOS
 * @param headers
 * @param body
 * @returns
 */
export async function createInvoicePOS(headers, body, sujetaAImpuestos = true) {
    return handlePossibleAxiosErrors(async () => {
        const sendBody = {
            ...body,
            taxable: sujetaAImpuestos, //(true) - Esto lo hace una factura
            issued: true,
            pos: true,
            invoice_details_attributes: arrayToObject(body.invoice_details),
            tag_ids: [
                "",
                ...(body.tagging_invoices?.map((x) => `${x.tag_id}`) ?? []),
            ],
        };
        if (sendBody.deleted_invoice_details)
            delete sendBody.deleted_invoice_details;
        if (sendBody.__rvfInternalFormId)
            delete sendBody.__rvfInternalFormId;
        if (sendBody.invoice_details)
            delete sendBody.invoice_details;
        if (sendBody.tagging_invoices)
            delete sendBody.tagging_invoices;
        const response = await httpZauru.post(`/pos/invoices.json`, { invoice: sendBody }, { headers });
        return response.data;
    });
}
/**
 * deleteInvoicePOS
 * @param headers
 * @param body
 */
export async function deleteInvoicePOS(headers, id) {
    return handlePossibleAxiosErrors(async () => {
        await httpZauru.delete(`/pos/invoices/${id}`, {
            headers,
        });
        return true;
    });
}
