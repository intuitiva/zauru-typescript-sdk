import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { isRouteErrorResponse, Links, Meta, Scripts, useRouteError, Link, } from "@remix-run/react";
import { useEffect, useState } from "react";
import { sendClientError } from "../../observability/sendClientError.js";
const DEFAULT_MESSAGE = "No pudimos cargar esta pantalla. Recarga la página e inténtalo de nuevo.";
const isTimeout = (message) => /TIMEOUT|timeout of \d+ms|no terminó a tiempo/i.test(message);
const isNetworkFailure = (message) => /Failed to fetch|Network ?Error|ECONNRESET|ETIMEDOUT|ENOTFOUND|socket hang up/i.test(message);
/** Upstream 5xx (Hasura/Heroku) reaches us as an axios message with the URL. */
const isUpstreamUnavailable = (message) => /HTTP 50[0-9]|Service Unavailable|Bad Gateway|Gateway Timeout|ENOTFOUND|ECONNREFUSED/i.test(message);
/**
 * Remix replaces a thrown `Error` with "An unknown error has occurred" before
 * it reaches the client, so a message that survived the wire is a real domain
 * rejection and safe to show. Everything else becomes one plain sentence.
 */
const isSanitized = (message) => !message.trim() ||
    /unknown error has occurred|Unexpected Server Error/i.test(message);
const describeRouteError = (error) => {
    if (isRouteErrorResponse(error)) {
        // A `json({ message })` thrown from a loader reaches the boundary as data.
        const data = error.data;
        const fromData = typeof data === "string"
            ? data
            : data && typeof data === "object" && typeof data.message === "string"
                ? data.message
                : "";
        if (fromData.trim() && !isSanitized(fromData))
            return fromData;
        switch (error.status) {
            case 401:
                return "Tu sesión expiró. Vuelve a iniciar sesión para continuar.";
            case 403:
                return "No tienes permiso para ver esta pantalla.";
            case 404:
                return "No encontramos lo que buscabas. Puede que ya se haya eliminado.";
            default:
                return error.status >= 500
                    ? "El sistema no respondió a tiempo. Vuelve a intentarlo en un momento."
                    : DEFAULT_MESSAGE;
        }
    }
    if (error instanceof Error) {
        const message = error.message?.trim() ?? "";
        if (isSanitized(message))
            return DEFAULT_MESSAGE;
        if (isTimeout(message)) {
            return "El sistema tardó demasiado en responder. Vuelve a intentarlo en un momento.";
        }
        if (isUpstreamUnavailable(message)) {
            return "El sistema no está disponible en este momento. Vuelve a intentarlo en unos minutos.";
        }
        if (isNetworkFailure(message)) {
            return "No pudimos conectar con el sistema. Revisa tu conexión e inténtalo de nuevo.";
        }
        return message;
    }
    return DEFAULT_MESSAGE;
};
/** Technical text for support, only revealed on demand. */
const describeErrorForSupport = (error) => {
    if (isRouteErrorResponse(error)) {
        return `Error en request: ${error.status} ${error.statusText}`;
    }
    if (error instanceof Error) {
        return [error.message, error.stack].filter(Boolean).join("\n\n");
    }
    return String(error);
};
export const ErrorLayout = ({ from, isRootLevel = true, error: parentError, onError, reportErrors = true, title = "¡Ups!", message, }) => {
    try {
        const error = useRouteError();
        const [showDetails, setShowDetails] = useState(false);
        useEffect(() => {
            const reportable = error instanceof Error ? error : parentError;
            if (reportable instanceof Error) {
                onError?.(reportable, { from });
            }
            if (!reportErrors || onError)
                return;
            if (reportable instanceof Error) {
                sendClientError({
                    message: reportable.message,
                    stack: reportable.stack,
                    source: "errorBoundary",
                    url: from,
                });
                return;
            }
            if (isRouteErrorResponse(error)) {
                sendClientError({
                    message: `Error en request: ${error.status}: ${error.statusText}`,
                    source: "errorBoundary",
                    url: from,
                });
            }
        }, [error, parentError, from, onError, reportErrors]);
        const visibleMessage = message ?? describeRouteError(error);
        const supportDetails = describeErrorForSupport(error);
        const heading = !isRootLevel && title === "¡Ups!" ? "No se pudo cargar" : title;
        const detailsToggle = (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", onClick: () => setShowDetails(!showDetails), className: "mb-4 text-blue-600 hover:text-blue-500 underline-offset-2 hover:underline transition duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded", "aria-expanded": showDetails, children: showDetails ? "Ocultar detalles" : "Ver detalles" }), showDetails && (_jsx("pre", { className: "mb-4 max-h-64 w-full overflow-auto rounded bg-gray-100 p-4 text-left text-xs text-gray-600 whitespace-pre-wrap", children: supportDetails }))] }));
        if (!isRootLevel) {
            return (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4", children: [_jsx("div", { className: "absolute inset-0 bg-black/50", "aria-hidden": "true" }), _jsxs("div", { role: "alertdialog", "aria-modal": "true", "aria-labelledby": "zauru-route-error-title", className: "relative z-10 w-full max-w-lg rounded-lg bg-white p-6 shadow-lg", children: [_jsx("h1", { id: "zauru-route-error-title", className: "text-xl font-semibold text-red-600 mb-3", children: heading }), _jsx("p", { className: "text-gray-700 mb-4", role: "alert", children: visibleMessage }), detailsToggle, _jsxs("div", { className: "flex flex-wrap items-center justify-end gap-3", children: [_jsx("button", { type: "button", onClick: () => window.location.reload(), className: "cursor-pointer rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500", children: "Reintentar" }), _jsx(Link, { to: "/", className: "cursor-pointer rounded-md px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500", children: "Ir al inicio" })] })] })] }));
        }
        const baseError = (_jsxs("div", { className: "min-h-screen flex flex-col items-center justify-center p-4", children: [_jsx("img", { src: "/logo.png", alt: "Zauru Logo", className: "mb-8 h-20" }), _jsx("h1", { className: "text-3xl font-extrabold text-red-500 mb-6", children: heading }), _jsxs("div", { className: "w-full max-w-2xl flex flex-col items-center", children: [_jsx("p", { className: "text-xl text-gray-300 mb-8 text-center", role: "alert", children: visibleMessage }), from && (_jsx("p", { className: "text-sm text-gray-500 mb-4 text-center", children: from })), _jsx("button", { type: "button", onClick: () => setShowDetails(!showDetails), className: "mb-4 text-blue-400 hover:text-blue-300 transition duration-300 cursor-pointer", "aria-expanded": showDetails, children: showDetails ? "Ocultar detalles" : "Ver detalles" }), showDetails && (_jsx("pre", { className: "mb-4 max-h-64 w-full overflow-auto rounded bg-gray-800 p-4 text-left text-xs text-gray-400 whitespace-pre-wrap", children: supportDetails }))] }), _jsx(Link, { to: "/", className: "bg-blue-600 text-white py-3 px-8 rounded-full text-lg font-semibold hover:bg-blue-700 transition duration-300 transform hover:scale-105", children: "Regresar al inicio" }), _jsx("div", { className: "mt-12 text-gray-500 text-center", children: _jsx("p", { children: "Si el problema persiste, por favor contacta a soporte." }) })] }));
        return (_jsxs("html", { lang: "es", className: "bg-gray-900 text-white", children: [_jsxs("head", { children: [_jsx("meta", { charSet: "utf-8" }), _jsx("meta", { name: "viewport", content: "width=device-width, initial-scale=1" }), _jsx("title", { children: "\u00A1Ups! Algo sali\u00F3 mal *" }), _jsx(Meta, {}), _jsx(Links, {})] }), _jsxs("body", { className: "min-h-screen flex flex-col items-center justify-center p-4", children: [baseError, _jsx(Scripts, {})] })] }));
    }
    catch (error) {
        console.error("Error en el layout de error:", error);
        return null;
    }
};
