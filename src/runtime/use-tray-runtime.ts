import { useRef } from "react";
import type { TrayHostActionsValue, TrayRuntimeStore } from "./types";
import { createTrayRuntimeStore } from "./store/create-tray-runtime-store";
import { useProfiledTrayEffect } from "../telemetry/tray-layout-effect-profiler";

// the store instance outlives provider renders so subscriptions hold
type Params = {
  anticipateKeyboard: () => void;
  isKeyboardVisible?: () => boolean;
  dismissFocusedInputs: (trayId?: string | null) => void | Promise<void>;
  registerFocusable: TrayHostActionsValue["registerFocusable"];
};

// create the runtime store and refresh its external dependencies
export const useTrayRuntime = ({
  anticipateKeyboard,
  isKeyboardVisible,
  dismissFocusedInputs,
  registerFocusable,
}: Params) => {
  const runtimeRef = useRef<TrayRuntimeStore | null>(null);

  if (!runtimeRef.current) {
    // create once because downstream hooks hold this store object
    runtimeRef.current = createTrayRuntimeStore({
      anticipateKeyboard,
      isKeyboardVisible,
      dismissFocusedInputs,
      registerFocusable,
    });
  }

  useProfiledTrayEffect("runtime/use-tray-runtime#1", () => {
    // swap dependencies in place so the store keeps its identity
    runtimeRef.current?.setDependencies({
      anticipateKeyboard,
      isKeyboardVisible,
      dismissFocusedInputs,
      registerFocusable,
    });
  }, [
    anticipateKeyboard,
    isKeyboardVisible,
    dismissFocusedInputs,
    registerFocusable,
  ]);

  return runtimeRef.current;
};
