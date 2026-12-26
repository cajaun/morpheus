import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useSyncExternalStore,
} from "react";
import { DEFAULT_TRAY_STEP_OPTIONS } from "./tray-step-options";
import type {
  ResolvedTrayStepOptions,
  TrayHostStateValue,
  TrayRuntimeStore,
} from "./types";

// runtime services stay apart from navigation policy
const TrayStoreContext = createContext<TrayRuntimeStore | null>(null);
const TrayScopeContext = createContext<string | null>(null);
const TrayStepOptionsContext =
  createContext<ResolvedTrayStepOptions>(DEFAULT_TRAY_STEP_OPTIONS);

export const TrayStoreProvider = TrayStoreContext.Provider;
export const TrayScopeProvider = TrayScopeContext.Provider;
export const TrayStepOptionsProvider = TrayStepOptionsContext.Provider;

// a hidden preloaded step reads its own step from this id
const TrayStepLayerContext = createContext<string | null>(null);
export const TrayStepLayerProvider = TrayStepLayerContext.Provider;
export const useTrayStepLayer = () => useContext(TrayStepLayerContext);

export const useTrayRuntimeStore = () => {
  const store = useContext(TrayStoreContext);

  if (!store) {
    throw new Error("Must be used within TrayProvider");
  }

  return store;
};

// subscribe to one stable selection of the external tray store
export const useTrayHostSelector = <T,>(
  selector: (state: TrayHostStateValue) => T,
) => {
  const store = useTrayRuntimeStore();
  const selectedSnapshotRef = useRef<{
    state: TrayHostStateValue;
    selector: (state: TrayHostStateValue) => T;
    value: T;
  } | null>(null);

  // cached per store snapshot because react requires a stable result
  const getSnapshot = useCallback(
    () => {
      const state = store.getState();
      const cached = selectedSnapshotRef.current;

      if (cached?.state === state && cached.selector === selector) {
        return cached.value;
      }

      const value = selector(state);

      if (cached && Object.is(cached.value, value)) {
        selectedSnapshotRef.current = {
          state,
          selector,
          value: cached.value,
        };
        return cached.value;
      }

      selectedSnapshotRef.current = { state, selector, value };
      return value;
    },
    [selector, store],
  );

  return useSyncExternalStore(
    store.subscribe,
    getSnapshot,
    getSnapshot,
  );
};

export const useTrayHostState = () => useTrayHostSelector((state) => state);

export const useTrayHostActions = () => useTrayRuntimeStore().actions;

// lifecycle records for diagnostics and integration code
export const useTrayTransitionLifecycle = () =>
  useTrayRuntimeStore().transitions;

export const useTrayHost = () => {
  const state = useTrayHostState();
  const actions = useTrayHostActions();

  // the merged hook supports tests and low-level integrations
  return {
    ...state,
    ...actions,
  };
};

export const useTrayScope = () => useContext(TrayScopeContext);

export const useTrayStepOptions = () =>
  useContext(TrayStepOptionsContext);

export {
  DEFAULT_TRAY_STEP_OPTIONS,
  resolveTrayStepOptions,
} from "./tray-step-options";
