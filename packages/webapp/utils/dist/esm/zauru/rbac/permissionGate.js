import { json } from "@remix-run/node";
const FALLBACK_MESSAGE = "No pudimos validar tus permisos. Vuelve a intentarlo en un momento.";
const TIMEOUT_MESSAGE = "Perdimos la conexión con el sistema mientras validábamos tus permisos. Vuelve a intentarlo en un momento.";
const isTimeoutMessage = (message) => message.startsWith("TIMEOUT:") || /no terminó a tiempo/i.test(message);
const isRedirectResponse = (error) => error instanceof Response && error.status >= 300 && error.status < 400;
/**
 * Same as `rbac.requirePermission`, but a timeout or upstream failure becomes
 * a `json()` Response (503/500) instead of a sanitized Remix Error.
 */
export async function requirePermissionOrFail(rbac, request, headers, session, permission) {
    try {
        return await rbac.requirePermission(headers, session, permission);
    }
    catch (error) {
        if (error instanceof Response || error?.status) {
            throw error;
        }
        const message = error instanceof Error ? error.message : String(error ?? "unknown");
        const timeout = isTimeoutMessage(message);
        console.error("[rbac] requirePermission failed", {
            message,
            url: request.url,
            method: request.method,
        });
        throw json({ message: timeout ? TIMEOUT_MESSAGE : FALLBACK_MESSAGE }, { status: timeout ? 503 : 500 });
    }
}
/**
 * Same gate, but loader/action timeouts return `{ ok: false, message }` so the
 * route can keep rendering and show a popup instead of the error boundary.
 * Redirects still throw.
 */
export async function requirePermissionOrMessage(rbac, request, headers, session, permission) {
    try {
        const access = await requirePermissionOrFail(rbac, request, headers, session, permission);
        return { ok: true, access };
    }
    catch (error) {
        if (isRedirectResponse(error) || error?.status === 302) {
            throw error;
        }
        if (error instanceof Response) {
            try {
                const data = (await error.json());
                const message = typeof data?.message === "string" && data.message.trim()
                    ? data.message
                    : FALLBACK_MESSAGE;
                return { ok: false, message };
            }
            catch {
                return { ok: false, message: FALLBACK_MESSAGE };
            }
        }
        throw error;
    }
}
