/**
 * Throws a redirect to `/login` if the request has no OAuth session cookie.
 * Attach as a route middleware on authenticated routes.
 */
export declare const authMiddleware: ({ request }: {
    request: Request;
}) => Promise<void>;
/**
 * Throws a redirect to `/` if the request already has an OAuth session cookie.
 * Attach to `/login`, `/callback` etc. to bounce already-logged-in users home.
 */
export declare const loginMiddleware: ({ request }: {
    request: Request;
}) => Promise<void>;
type SessionRefreshOptions = {
    shouldRefresh?: (request: Request, response: Response) => boolean;
};
/** Refreshes the cookie and Redis TTL after requests selected by the app. */
export declare function createSessionRefreshMiddleware({ shouldRefresh }?: SessionRefreshOptions): ({ request }: {
    request: Request;
}, next: () => Promise<Response>) => Promise<Response>;
export declare const sessionRefreshMiddleware: ({ request }: {
    request: Request;
}, next: () => Promise<Response>) => Promise<Response>;
export {};
