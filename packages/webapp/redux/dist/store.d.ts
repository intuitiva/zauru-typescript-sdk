import type { TypedUseSelectorHook } from "react-redux";
import type { AnyAction } from "@reduxjs/toolkit";
import { Tuple } from "@reduxjs/toolkit";
/**
 * Full Redux snapshot key in `localStorage`. Written by
 * `persistanceLocalStorageMiddleware` after every action.
 *
 * **QuotaExceededError:** Browsers cap `localStorage` per origin (often ~5MiB,
 * not standardized). `setItem` throws `QuotaExceededError` when the new value
 * plus existing data for that origin exceeds the cap.
 *
 * **Why only some tenants/devices:** Serialized state grows with cached
 * catalogs (items, invoices, forms, etc.). Heavy tenants hit the limit sooner;
 * private mode, Safari, or nearly full disks can lower the effective cap. Other
 * apps on the same origin share the same quota.
 */
export declare const LOCAL_STORAGE_REDUX_NAME = "___redux__state__v8.0";
type PersistSliceName = string;
export type ReduxPersistConfig = {
    /**
     * Slice names written to `localStorage`. Catalogs and other cache stay in
     * memory only. Call from the app so each webapp chooses what must survive a
     * reload (session, drafts, queues). If omitted, cache slices are dropped and
     * the rest is persisted.
     */
    keepWhenQuotaExceeded: PersistSliceName[];
};
/** Per-app persist policy. Call once on startup, before the first dispatch. */
export declare function configureReduxPersist(config: ReduxPersistConfig): void;
type Whitelist = {
    [K in keyof RootState]?: string[];
};
export declare const store: import("@reduxjs/toolkit").EnhancedStore<any, AnyAction, Tuple<[import("@reduxjs/toolkit").StoreEnhancer<{
    dispatch: {};
}>, import("@reduxjs/toolkit").StoreEnhancer]>>;
export declare const cleanLocalStorage: (whitelist?: Whitelist) => void;
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export declare const useAppSelector: TypedUseSelectorHook<RootState>;
export declare const useAppDispatch: () => AppDispatch;
export type ReduxParamsConfig = {
    online?: boolean;
    /**
     * When true and Redux already has rows for this catalog, the hook returns cached
     * data immediately (loading stays false) and refreshes in the background. A
     * successful fetch replaces Redux and local state; failures keep the cached data.
     */
    staleWhileRevalidate?: boolean;
    wheres?: string[];
    otherParams?: {
        [key: string]: string;
    };
};
export type FetcherErrorType = {
    title?: string;
    description?: string;
    type?: "error" | "warning" | "info" | "success";
};
export {};
