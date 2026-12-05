import { type Session } from "@remix-run/node";
import type { WebappAccessContext } from "@zauru-sdk/types";
export type PermissionRbac = {
    requirePermission: (headers: unknown, session: Session, key: string) => Promise<WebappAccessContext>;
};
export type PermissionGateOk = {
    ok: true;
    access: WebappAccessContext;
};
export type PermissionGateFail = {
    ok: false;
    message: string;
};
export type PermissionGateResult = PermissionGateOk | PermissionGateFail;
/**
 * Same as `rbac.requirePermission`, but a timeout or upstream failure becomes
 * a `json()` Response (503/500) instead of a sanitized Remix Error.
 */
export declare function requirePermissionOrFail(rbac: PermissionRbac, request: Request, headers: unknown, session: Session, permission: string): Promise<WebappAccessContext>;
/**
 * Same gate, but loader/action timeouts return `{ ok: false, message }` so the
 * route can keep rendering and show a popup instead of the error boundary.
 * Redirects still throw.
 */
export declare function requirePermissionOrMessage(rbac: PermissionRbac, request: Request, headers: unknown, session: Session, permission: string): Promise<PermissionGateResult>;
