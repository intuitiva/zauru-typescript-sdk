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
const DEFAULT_TTL_MS = 60_000;
const DEFAULT_MAX_ENTRIES = 500;
/**
 * `null` keys bypass the cache entirely: without a stable identity a stored
 * value could hand one user another user's permissions.
 */
export function createAccessCache({ ttlMs = DEFAULT_TTL_MS, maxEntries = DEFAULT_MAX_ENTRIES, } = {}) {
    const entries = new Map();
    const pending = new Map();
    const prune = () => {
        const now = Date.now();
        for (const [key, entry] of entries) {
            if (entry.expiresAt <= now)
                entries.delete(key);
        }
        while (entries.size > maxEntries) {
            const oldest = entries.keys().next();
            if (oldest.done)
                break;
            entries.delete(oldest.value);
        }
    };
    const read = async (key, load) => {
        if (key == null || ttlMs <= 0)
            return load();
        const cached = entries.get(key);
        if (cached && cached.expiresAt > Date.now())
            return cached.value;
        const inFlight = pending.get(key);
        if (inFlight)
            return inFlight;
        const request = (async () => {
            try {
                const value = await load();
                prune();
                entries.set(key, { value, expiresAt: Date.now() + ttlMs });
                return value;
            }
            finally {
                pending.delete(key);
            }
        })();
        pending.set(key, request);
        return request;
    };
    const clear = (key) => {
        if (key == null) {
            entries.clear();
            pending.clear();
            return;
        }
        entries.delete(key);
        pending.delete(key);
    };
    const clearPrefix = (prefix) => {
        for (const key of [...entries.keys()]) {
            if (key.startsWith(prefix))
                entries.delete(key);
        }
        for (const key of [...pending.keys()]) {
            if (key.startsWith(prefix))
                pending.delete(key);
        }
    };
    return { read, clear, clearPrefix, size: () => entries.size };
}
