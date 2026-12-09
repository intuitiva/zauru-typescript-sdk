import { getSession } from "@zauru-sdk/services";
/** Reads the session once for a Request, including concurrent callers. */
export declare function getRequestSession(request: Request): ReturnType<typeof getSession>;
