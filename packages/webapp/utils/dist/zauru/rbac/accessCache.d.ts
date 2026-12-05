/**
 * Short-lived, per-process cache for the app-wide RBAC snapshot.
 *
 * The snapshot itself lives in Redis (one key per webapp). This map only
 * dedupes concurrent lookups on the same lambda and avoids a Redis round-trip
 * for a few seconds. It is not per-employee and never goes to the browser.
 *
 * Failures are never cached. Role/assignment writes clear memory and Redis.
 */
export type AccessCacheOptions = {
    /** How long a resolved value stays valid. `0` disables the cache. */
    ttlMs?: number;
    /** Cap on stored entries; oldest are dropped first. */
    maxEntries?: number;
};
export type AccessCache<T> = {
    /** Resolves through the cache, sharing in-flight lookups. */
    read: (key: string | null, load: () => Promise<T>) => Promise<T>;
    /** Drops one key (or everything when omitted). */
    clear: (key?: string) => void;
    /** Drops every key starting with `prefix`. */
    clearPrefix: (prefix: string) => void;
    size: () => number;
};
/**
 * `null` keys bypass the cache entirely: without a stable identity a stored
 * value could hand one user another user's permissions.
 */
export declare function createAccessCache<T>({ ttlMs, maxEntries, }?: AccessCacheOptions): AccessCache<T>;
