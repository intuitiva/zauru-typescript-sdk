import { redirect } from "react-router";
import { getRefreshSession } from "@zauru-sdk/services";
import { getRequestSession } from "./request-session.js";

/**
 * Throws a redirect to `/login` if the request has no OAuth session cookie.
 * Attach as a route middleware on authenticated routes.
 */
export const authMiddleware = async ({ request }: { request: Request }) => {
  const session = await getRequestSession(request);

  if (!session.has("code")) {
    console.log(
      "[appocus/auth] User is not authenticated, redirecting to login.",
    );
    throw redirect("/login");
  }
};

/**
 * Throws a redirect to `/` if the request already has an OAuth session cookie.
 * Attach to `/login`, `/callback` etc. to bounce already-logged-in users home.
 */
export const loginMiddleware = async ({ request }: { request: Request }) => {
  const session = await getRequestSession(request);

  if (session.has("code")) {
    console.log(
      "[appocus/auth] User is already authenticated, redirecting to home.",
    );
    throw redirect("/");
  }
};

type SessionRefreshOptions = {
  shouldRefresh?: (request: Request, response: Response) => boolean;
};

/** Refreshes the cookie and Redis TTL after requests selected by the app. */
export function createSessionRefreshMiddleware({ shouldRefresh }: SessionRefreshOptions = {}) {
  return async (
    { request }: { request: Request },
    next: () => Promise<Response>,
  ): Promise<Response> => {
    const response = await next();

    try {
      if (shouldRefresh && !shouldRefresh(request, response)) return response;

      const session = await getRequestSession(request);
      if (!session.has("code")) return response;

      const setCookie = await getRefreshSession(request);
      if (!setCookie || typeof setCookie !== "string") return response;

      const headers = new Headers(response.headers);
      headers.append("Set-Cookie", setCookie);

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    } catch {
      return response;
    }
  };
}

export const sessionRefreshMiddleware = createSessionRefreshMiddleware();
