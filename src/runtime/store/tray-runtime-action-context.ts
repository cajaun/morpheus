// services shared by the runtime action modules
import type {
  TrayHostActionsValue,
  TrayHostStateValue,
  TrayTransitionContract,
  TrayTransitionLifecycle,
} from "../types";

export type TrayRuntimeDependencies = {
  anticipateKeyboard: () => void;
  isKeyboardVisible?: () => boolean;
  dismissFocusedInputs: (trayId?: string | null) => void | Promise<void>;
  registerFocusable: TrayHostActionsValue["registerFocusable"];
};

export type TrayRuntimeActionContext = {
  getState: () => TrayHostStateValue;
  setState: (
    nextState:
      | TrayHostStateValue
      | ((current: TrayHostStateValue) => TrayHostStateValue),
  ) => void;
  getDependencies: () => TrayRuntimeDependencies;
  allocateTransitionGeneration: () => number;
  transitions: TrayTransitionLifecycle;
  getPendingPageTransition: () => TrayTransitionContract | null;
  setPendingPageTransition: (
    transition: TrayTransitionContract | null,
  ) => void;
  justOpenedRef: { current: boolean };
  // the latest step change waits for a boundary it would cut off
  holdNavigation: (held: HeldNavigation) => void;
  dropHeldNavigation: () => void;
};

export type HeldNavigation = {
  generation: number;
  trayId: string;
  run: () => void;
};
