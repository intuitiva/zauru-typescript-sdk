import type { TypedUseSelectorHook } from "react-redux";
import { useDispatch, useSelector } from "react-redux";
import type { AnyAction, MiddlewareAPI, Reducer } from "@reduxjs/toolkit";
import { Tuple, combineReducers, configureStore } from "@reduxjs/toolkit";
import catalogsReducer from "./slices/catalogs.slice.js";
import profilesReducer from "./slices/profile.slice.js";
import webappTablesReducer from "./slices/webapp-tables.slice.js";
import receptionsReducer from "./slices/reception.slice.js";
import sessionReducer from "./slices/session.slice.js";
import templateReducer from "./slices/templates.slice.js";
import automaticNumberReducer from "./slices/automaticNumbers.slice.js";
import tableReducer from "./slices/tables.slice.js";
import formSavedDataReducer from "./slices/formsSavedData.slice.js";
import formValidationReducer from "./slices/formValidation.slice.js";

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
export const LOCAL_STORAGE_REDUX_NAME = "___redux__state__v8.0";

function isQuotaExceededError(error: unknown): boolean {
  if (error instanceof DOMException && error.name === "QuotaExceededError") {
    return true;
  }
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: string }).name === "QuotaExceededError"
  );
}

/**
 * Cache slices that are cheap to refetch. Dropped first when the origin
 * quota is full, unless the app set `keepWhenQuotaExceeded`.
 */
const DEFAULT_DROP_ON_QUOTA = new Set(["catalogs", "tables", "webappTables"]);

type PersistSliceName = string;

let keepWhenQuotaExceeded: PersistSliceName[] | undefined;

export type ReduxPersistConfig = {
  /**
   * Slice names to keep when `localStorage` is full, in priority order.
   * Everything else is reset to its initial value. Call from the app so each
   * webapp chooses what must survive a reload (session, drafts, queues, …).
   */
  keepWhenQuotaExceeded: PersistSliceName[];
};

/** Per-app persist policy. Call once on startup, before the first dispatch. */
export function configureReduxPersist(config: ReduxPersistConfig): void {
  keepWhenQuotaExceeded = [...config.keepWhenQuotaExceeded];
}

function slimStateForQuota(state: RootState): RootState {
  const initial = buildSliceInitialStates() as RootState;
  const next = { ...initial } as Record<string, unknown>;
  const stateRecord = state as Record<string, unknown>;

  if (keepWhenQuotaExceeded?.length) {
    for (const sliceName of keepWhenQuotaExceeded) {
      next[sliceName] = stateRecord[sliceName] ?? initial[sliceName as never];
    }
    return next as RootState;
  }

  for (const sliceName of Object.keys(initial)) {
    if (DEFAULT_DROP_ON_QUOTA.has(sliceName)) continue;
    next[sliceName] = stateRecord[sliceName] ?? initial[sliceName as never];
  }
  return next as RootState;
}

function persistReduxStateToLocalStorage(state: RootState): void {
  if (typeof document === "undefined") {
    return;
  }
  try {
    localStorage.setItem(LOCAL_STORAGE_REDUX_NAME, JSON.stringify(state));
  } catch (error) {
    if (isQuotaExceededError(error)) {
      try {
        const slim = JSON.stringify(slimStateForQuota(state));
        try {
          localStorage.setItem(LOCAL_STORAGE_REDUX_NAME, slim);
        } catch {
          localStorage.removeItem(LOCAL_STORAGE_REDUX_NAME);
          localStorage.setItem(LOCAL_STORAGE_REDUX_NAME, slim);
        }
        console.warn(
          "[@zauru-sdk/redux] localStorage quota exceeded; persisted a reduced snapshot.",
          { key: LOCAL_STORAGE_REDUX_NAME },
        );
        return;
      } catch (slimError) {
        console.warn(
          "[@zauru-sdk/redux] localStorage quota exceeded; Redux state was not persisted.",
          { key: LOCAL_STORAGE_REDUX_NAME, error: slimError },
        );
        return;
      }
    }
    console.error(
      "[@zauru-sdk/redux] Failed to persist Redux state to localStorage.",
      error,
    );
  }
}

const persistanceLocalStorageMiddleware =
  (store: MiddlewareAPI) => (next: (action: any) => any) => (action: any) => {
    const result = next(action);
    persistReduxStateToLocalStorage(store.getState() as RootState);
    return result;
  };

const buildSliceInitialStates = () => ({
  catalogs: catalogsReducer(undefined, { type: "@@INIT" }),
  profiles: profilesReducer(undefined, { type: "@@INIT" }),
  webappTables: webappTablesReducer(undefined, { type: "@@INIT" }),
  receptions: receptionsReducer(undefined, { type: "@@INIT" }),
  session: sessionReducer(undefined, { type: "@@INIT" }),
  templates: templateReducer(undefined, { type: "@@INIT" }),
  automaticNumbers: automaticNumberReducer(undefined, { type: "@@INIT" }),
  tables: tableReducer(undefined, { type: "@@INIT" }),
  formSavedData: formSavedDataReducer(undefined, { type: "@@INIT" }),
  formValidation: formValidationReducer(undefined, { type: "@@INIT" }),
});

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const preloadedState = (() => {
  try {
    if (!(typeof document === "undefined")) {
      const savedState = localStorage.getItem(LOCAL_STORAGE_REDUX_NAME);
      if (savedState) {
        const parsed = JSON.parse(savedState);
        // Merge each slice's defaults with the persisted state so that catalogs
        // (or other entries) added in newer versions of the app are not missing
        // when the user has an older snapshot in localStorage. Without this
        // merge, `state.catalogs[NEW_CATALOG]` would be undefined and any
        // reducer that mutates it (e.g. catalogsFetchStart) would throw.
        const initialStates = buildSliceInitialStates();
        const merged: Record<string, unknown> = {};
        for (const sliceName of Object.keys(initialStates) as Array<
          keyof ReturnType<typeof buildSliceInitialStates>
        >) {
          const sliceInitial = initialStates[sliceName];
          const persistedSlice = (parsed as Record<string, unknown>)?.[
            sliceName
          ];
          if (isPlainObject(sliceInitial) && isPlainObject(persistedSlice)) {
            merged[sliceName] = { ...sliceInitial, ...persistedSlice };
          } else {
            merged[sliceName] = persistedSlice ?? sliceInitial;
          }
        }
        return merged;
      }
    }
  } catch (e) {
    // Ignorar los errores, se utiliza el estado inicial definido en cada reducer
  }
})();

type Whitelist = {
  [K in keyof RootState]?: string[];
};

const RESET_STORE = "zauru/RESET_STORE";

const appReducer = combineReducers({
  catalogs: catalogsReducer,
  profiles: profilesReducer,
  webappTables: webappTablesReducer,
  receptions: receptionsReducer,
  session: sessionReducer,
  templates: templateReducer,
  automaticNumbers: automaticNumberReducer,
  tables: tableReducer,
  formSavedData: formSavedDataReducer,
  formValidation: formValidationReducer,
} as any);

const rootReducer = (
  state: ReturnType<typeof appReducer> | undefined,
  action: AnyAction,
) => {
  if (action.type === RESET_STORE) {
    return action.payload as ReturnType<typeof appReducer>;
  }
  return appReducer(state, action);
};

export const store = configureStore({
  reducer: rootReducer as unknown as Reducer<any, AnyAction>,
  preloadedState,
  middleware: (getDefaultMiddleware) =>
    new Tuple(persistanceLocalStorageMiddleware),
});

export const cleanLocalStorage = (whitelist: Whitelist = {}) => {
  const savedState = localStorage.getItem(LOCAL_STORAGE_REDUX_NAME);
  const state = JSON.parse(savedState ?? "{}") as RootState;
  try {
    //delete all cookies
    // const deleteAllCookies = () => {
    //   const cookies = document.cookie.split(";");
    //   for (const cookie of cookies) {
    //     const eqPos = cookie.indexOf("=");
    //     const name = eqPos > -1 ? cookie.substring(0, eqPos) : cookie;
    //     document.cookie = name + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT";
    //   }
    // };

    // deleteAllCookies();

    //delete caché
    caches.keys().then((names) => {
      for (const name of names) {
        caches.delete(name);
      }
    });

    //unregister service workers
    // navigator.serviceWorker.getRegistrations().then((registrations) => {
    //   for (const registration of registrations) {
    //     registration.unregister();
    //   }
    // });

    // Limpiar todo el localStorage
    localStorage.clear();
  } catch (error) {
    console.error(error);
  }

  try {
    if (!(typeof document === "undefined")) {
      const initialState: RootState = buildSliceInitialStates() as RootState;
      const newState: RootState = { ...initialState };

      if (Object.keys(state)?.length > 0) {
        const stateRecord = state as Record<string, any>;
        const nextState = newState as Record<string, any>;
        const whitelistRecord = whitelist as Record<
          string,
          string[] | undefined
        >;

        for (const reducerName in whitelist) {
          if (Object.prototype.hasOwnProperty.call(stateRecord, reducerName)) {
            const reducerState = stateRecord[reducerName];
            const whitelistKey = whitelistRecord[reducerName];

            if (whitelistKey && whitelistKey.length > 0) {
              nextState[reducerName] = nextState[reducerName]
                ? { ...nextState[reducerName] }
                : {};

              for (const propertyName of whitelistKey) {
                if (
                  reducerState &&
                  Object.prototype.hasOwnProperty.call(
                    reducerState,
                    propertyName,
                  )
                ) {
                  nextState[reducerName][propertyName] =
                    reducerState[propertyName];
                }
              }
            } else if (reducerState) {
              nextState[reducerName] = reducerState;
            }
          }
        }
      }

      persistReduxStateToLocalStorage(newState);
      store.dispatch({ type: RESET_STORE, payload: newState });
    }
  } catch (e) {
    if (isQuotaExceededError(e)) {
      console.warn(
        "[@zauru-sdk/redux] localStorage quota exceeded while saving after cleanLocalStorage.",
        { key: LOCAL_STORAGE_REDUX_NAME, error: e },
      );
    } else {
      console.error(
        "Ocurrió un error al clonar y eliminar el viejo localStorage",
        e,
      );
    }
  }
};

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export const useAppDispatch: () => AppDispatch = useDispatch;

export type ReduxParamsConfig = {
  online?: boolean;
  /**
   * When true and Redux already has rows for this catalog, the hook returns cached
   * data immediately (loading stays false) and refreshes in the background. A
   * successful fetch replaces Redux and local state; failures keep the cached data.
   */
  staleWhileRevalidate?: boolean;
  wheres?: string[];
  otherParams?: { [key: string]: string };
};

export type FetcherErrorType = {
  title?: string;
  description?: string;
  type?: "error" | "warning" | "info" | "success";
};
