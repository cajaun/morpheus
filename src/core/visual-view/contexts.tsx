import React, { useMemo } from "react";
import Animated, { type SharedValue } from "react-native-reanimated";
import {
  createTrayLayoutFollowerTransition,
  createTrayLayoutTransition,
} from "../animation/tray-layout";
import {
  type TrayKeyboardGate,
  type TrayTransitionStart,
} from "../transition-start";
import {
  resolveTrayContentMotionDirection,
  type TrayContentSlide,
} from "../transition-motion-direction";
import { useTrayGesture } from "../input/use-tray-gesture";

export type TrayFooterInteraction = {
  interactive: boolean;
  isSurfaceReady: boolean;
};

export type TrayBackdropInteraction = {
  interactive: boolean;
  onRequestClose: () => void;
};

export const TrayGestureContext = React.createContext<
  ReturnType<typeof useTrayGesture> | undefined
>(undefined);

export const TrayFooterInteractionContext = React.createContext<
  TrayFooterInteraction | undefined
>(undefined);

export const TrayBackdropInteractionContext = React.createContext<
  TrayBackdropInteraction | undefined
>(undefined);

export const TrayKeyboardStickyContext = React.createContext(false);

// whether the current step is putting the keyboard away
export const TrayKeyboardLeavingContext = React.createContext(false);

// whether a fullscreen step's footer follows the keyboard, null outside a keyboard-capable tray
export const TrayFullScreenKeyboardContext = React.createContext<
  boolean | null
>(null);

// a fullscreen boundary as the keyboard sees it
export type TrayKeyboardBoundary = {
  // the shell rides the keyboard across it
  carries: boolean;
  // the keyboard is up at both ends, so nothing of its own brings the shell to the height a sheet has above it
  stays: boolean;
  // the shell is still between fullscreen and a sheet
  moving: boolean;
  // the height the sheet is heading for, known before it gets there
  sheetHeight: number | null;
  // the mode at either end, the same one twice at rest
  fromFullScreen: boolean;
  toFullScreen: boolean;
};

export const NO_KEYBOARD_BOUNDARY: TrayKeyboardBoundary = {
  carries: false,
  stays: false,
  moving: false,
  sheetHeight: null,
  fromFullScreen: false,
  toFullScreen: false,
};

export const NO_KEYBOARD_BOUNDARY_FULL_SCREEN: TrayKeyboardBoundary = {
  ...NO_KEYBOARD_BOUNDARY,
  fromFullScreen: true,
  toFullScreen: true,
};

export const TrayKeyboardBoundaryContext =
  React.createContext<TrayKeyboardBoundary>(NO_KEYBOARD_BOUNDARY);

// present under a keyboard-capable tray, the sheet layout waits on it for keyboard steps
export const TrayKeyboardGateContext =
  React.createContext<TrayKeyboardGate | null>(null);

// per-step transition values reach the few leaves that read them through context, so memoized surfaces in between skip with timing unchanged
export type TrayShellTransitionValue = {
  contentMotionDirection: ReturnType<typeof resolveTrayContentMotionDirection>;
  contentSlide: TrayContentSlide;
  trayTransitionStart: TrayTransitionStart;
  layoutAnimationConfig: ReturnType<typeof createTrayLayoutTransition>;
  // for views inside the sheet that hold its bottom edge while the sheet's own layout animates
  followerLayoutAnimationConfig: ReturnType<
    typeof createTrayLayoutFollowerTransition
  >;
};

export const TrayShellTransitionContext =
  React.createContext<TrayShellTransitionValue | null>(null);

// sheet-only frame values, the height lock and the step's sheet class, delivered past the memoized surface
export type TraySheetFrameValue = {
  presentationFrameStyle: React.ComponentProps<typeof Animated.View>["style"];
  renderedClassName?: string;
};

export const TraySheetFrameContext =
  React.createContext<TraySheetFrameValue | null>(null);

export const TraySheetFrameProvider = ({
  presentationFrameStyle,
  renderedClassName,
  children,
}: TraySheetFrameValue & { children: React.ReactNode }) => {
  const value = useMemo(
    () => ({ presentationFrameStyle, renderedClassName }),
    [presentationFrameStyle, renderedClassName],
  );

  return (
    <TraySheetFrameContext.Provider value={value}>
      {children}
    </TraySheetFrameContext.Provider>
  );
};

// the sheet view reads the layout config and flag from context so a change re-renders that view alone
export const TraySheetLayoutAnimationContext = React.createContext(false);

// the sheet's drag, opening and closing offset
export const TrayDragOffsetContext =
  React.createContext<SharedValue<number> | null>(null);

// height of the fixed footer, read when the sheet limits its content height
export const TrayFixedFooterHeightContext =
  React.createContext<SharedValue<number> | null>(null);
