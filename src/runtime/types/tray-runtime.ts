import type React from "react";
import type { RefObject } from "react";
import type {
  KeyboardTypeOptions,
  StyleProp,
  ViewStyle,
} from "react-native";
import type { SharedValue } from "react-native-reanimated";
import type { TrayTransitionContract } from "./tray-transition";
import type { TrayTransitionLifecycle } from "./tray-transition";

// public compatibility type, transition contracts carry the keyboard ownership decision
export type KeyboardTransitionMode = "idle" | "entering" | "exiting";

// runtime contracts apart from the context hook implementation
export type TrayFullScreenCloseBehavior = "dismiss" | "returnToShell";
export type TrayFullScreenTransition = "morph" | "slide";
export type TrayContentTransition = "fade" | "slide";
export type TrayOpenTransition = "slide" | "expandFromTrigger";
export type TrayCloseTransition = "slide" | "collapseToTrigger";

export type TrayTransitionOptions = {
  open?: TrayOpenTransition;
  close?: TrayCloseTransition;
  origin?: "screenBottom" | "fullScreenFooter";
};

export type TrayStepOptions = {
  scale?: boolean;
  /** how this step's content arrives, fade by default, slide moves it in from the side and going back slides it out again */
  contentTransition?: TrayContentTransition;
  /** the tray moves with the keyboard on this step, true for one that brings it up as it opens, "onFocus" for one whose field waits for a tap, like a search over a list */
  keyboardAware?: boolean | "onFocus";
  fullScreen?: boolean;
  shouldScaleBackground?: boolean;
  fullScreenBackgroundScale?: number;
  fullScreenDraggable?: boolean;
  fullScreenCloseBehavior?: TrayFullScreenCloseBehavior;
  fullScreenTransition?: TrayFullScreenTransition;
  fullScreenSafeAreaTop?: boolean;
  style?: StyleProp<ViewStyle>;
  className?: string;
  footerStyle?: StyleProp<ViewStyle>;
  /** keep this step rendered hidden while it neighbours the current step so moving to it reuses it, on by default, false mounts it on the tap */
  preload?: boolean;
  /** the keyboard Tray.TextInput fields in this step default to, a field's own keyboardType still wins */
  keyboardType?: KeyboardTypeOptions;
};

export type TrayStepProps = {
  children: React.ReactNode;
  options?: TrayStepOptions;
};

export type TrayStepDefinition = {
  key: string;
  header?: React.ReactNode;
  content: React.ReactNode;
  // a footer inside the step, consecutive footers share one layer unless their ids differ
  footer?: React.ReactNode;
  footerId?: string;
  options?: TrayStepOptions;
};

export type TrayRegistration = {
  steps: TrayStepDefinition[];
  footer?: React.ReactNode;
  dismissible?: boolean;
  transition?: TrayTransitionOptions;
  pages?: TrayPagesRegistration;
  /** owning tray scope of an internally registered nested tray */
  parentTrayId?: string;
  /** internal, the nested tray can open but its prepared host waits for the parent's transition */
  deferHostPreparation?: boolean;
};

export type TrayStackEntry = {
  trayId: string;
  index: number;
  parentTrayId?: string | null;
};

export type TrayPagesRegistration = {
  stepKey: string;
  pageIndex: number;
  totalPages: number;
  hasFooter: boolean;
  canGoNext: boolean;
  canGoBack: boolean;
  nextPage: () => void;
  backPage: () => void;
  setPage: (index: number) => void;
  progress: SharedValue<number>;
};

export type ResolvedTrayStepOptions = {
  hasFooter: boolean;
  scale: boolean;
  contentTransition?: TrayContentTransition;
  keyboardAware: boolean;
  // the keyboard only comes once a field is tapped
  keyboardOnFocus: boolean;
  fullScreen: boolean;
  shouldScaleBackground: boolean;
  fullScreenBackgroundScale: number;
  fullScreenDraggable: boolean;
  fullScreenCloseBehavior: TrayFullScreenCloseBehavior;
  fullScreenTransition: TrayFullScreenTransition;
  fullScreenSafeAreaTop: boolean;
  style?: StyleProp<ViewStyle>;
  className?: string;
  footerStyle?: StyleProp<ViewStyle>;
  preload: boolean;
  keyboardType?: KeyboardTypeOptions;
};

export type TrayHostStateValue = {
  registry: Record<string, TrayRegistration>;
  activeTrayId: string | null;
  activeIndex: number;
  stack: TrayStackEntry[];
  transitionGeneration: number;
  // retained descriptor for the presenter, lifecycle activity comes from TrayTransitionLifecycle.getActive()
  lastTransition: TrayTransitionContract | null;
};

export type TrayHostActionsValue = {
  registerTray: (id: string, registration: TrayRegistration) => void;
  unregisterTray: (id: string) => void;
  registerTrayPages: (id: string, pages: TrayPagesRegistration | null) => void;
  openTray: (id: string) => void;
  openNestedTray: (
    id: string,
    parentTrayId?: string | null,
  ) => void;
  closeActiveTray: () => void;
  requestCloseActiveTray: () => void;
  nextStep: () => void;
  previousStep: () => void;
  requestPageTransition: (
    trayId: string,
    stepKey: string,
    fromPageIndex: number,
    toPageIndex: number,
  ) => number | null;
  anticipateKeyboard: () => void;
  dismissKeyboardForTray: (trayId?: string | null) => void;
  registerFocusable: (
    trayId: string,
    ref: React.RefObject<any>,
  ) => () => void;
};

export type TrayRuntimeStore = {
  getState: () => TrayHostStateValue;
  subscribe: (listener: () => void) => () => void;
  actions: TrayHostActionsValue;
  justOpenedRef: RefObject<boolean>;
  transitions: TrayTransitionLifecycle;
  setDependencies: (params: {
    anticipateKeyboard: () => void;
    isKeyboardVisible?: () => boolean;
    dismissFocusedInputs: (trayId?: string | null) => void | Promise<void>;
    registerFocusable: TrayHostActionsValue["registerFocusable"];
  }) => void;
};
