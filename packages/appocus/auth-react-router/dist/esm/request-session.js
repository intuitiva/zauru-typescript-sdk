import { getSession } from "@zauru-sdk/services";
const sessions = new WeakMap();
/** Reads the session once for a Request, including concurrent callers. */
export function getRequestSession(request) {
    const existing = sessions.get(request);
    if (existing)
        return existing;
    const session = getSession(request.headers.get("Cookie") ?? "");
    sessions.set(request, session);
    return session;
}
