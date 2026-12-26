import { createContext } from "react";
import { Animated as RNAnimated } from "react-native";

// null outside a keyboard-capable tray
export const TrayKeyboardHeldBackContext =
  createContext<RNAnimated.AnimatedInterpolation<number> | null>(null);

// carries the sheet between two steps' heights as the keyboard moves
export const TrayKeyboardStepOffsetContext =
  createContext<RNAnimated.AnimatedInterpolation<number> | null>(null);

// the same offset for what is inside the sheet
export const TrayKeyboardContentOffsetContext =
  createContext<RNAnimated.AnimatedInterpolation<number> | null>(null);

// switching the lift between fullscreen and a sheet takes it back on the same native value
export type TrayKeyboardKeptLift = {
  // whether the sheet was lifted when this was worked out
  follows: boolean;
  generation: number;
  // the clock moves the sheet by the difference and the last value stays
  from: number;
  to: number;
  // a tall sheet rises less than its clip
  clipTo: number;
};

export const TrayKeyboardKeptLiftContext =
  createContext<TrayKeyboardKeptLift | null>(null);

export type TrayKeyboardSheet = {
  // an expected height would move the sheet before it resizes so only the laid out one counts
  reportSheetHeight: (height: number) => void;
  // content that gets shorter while covered leaves the sheet as it is
  holdsHeight: () => boolean;
  // called once the keyboard is gone
  remeasureRef: { current: (() => void) | null };
};

// stable so measuring never re-renders for the keyboard
export const TrayKeyboardSheetContext = createContext<TrayKeyboardSheet | null>(
  null,
);

// what a scroll view adds to its bottom inset so its last row clears the raised footer
export const TrayKeyboardOverlapContext = createContext(0);
