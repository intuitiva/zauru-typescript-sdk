/**
 * Short-lived, per-process cache for RBAC lookups.
 *
 * Every loader of a webapp calls `resolveAccess` (assignments + role) and the
 * catalogs fire in parallel, so a single page load used to issue 10-20 Hasura
 * queries for the same employee. Under load those queries stack up, Hasura
 * queues them, and one of them crosses the 25s action budget, taking the whole
 * route down with a generic error boundary.
 *
 * Two things keep that from happening:
 * - `pending` dedupes concurrent lookups (the parallel catalogs share one query).
 * - `entries` reuses the result for a few seconds across invocations that land
 *   on the same lambda instance.
 *
 * Failures are never cached, and any role/assignment write clears the cache so
 * permission changes apply immediately on the instance that wrote them.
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
