// who the keyboard lifts, all of it on one native value, React Native hands iOS every change of a value by itself and a frame can come between any two of them, one that has only half of a switch shows the tray a whole keyboard away from where it belongs
import { createContext, useState } from "react";
import { Animated as RNAnimated } from "react-native";

export const TRAY_LIFTS_NOTHING = 0;
export const TRAY_LIFTS_SHEET = 1;
// a fullscreen step's shell stays, only its footer rises
export const TRAY_LIFTS_FOOTER = 2;

export type TrayKeyboardLiftMode =
  | typeof TRAY_LIFTS_NOTHING
  | typeof TRAY_LIFTS_SHEET
  | typeof TRAY_LIFTS_FOOTER;

// the mode is what is left over by this, the kept offset is counted in it
const MODES = 4;

export type TrayKeyboardLiftSwitch = {
  // the whole sheet's and the fullscreen footer's share of the lift, 0 or 1
  sheet: RNAnimated.AnimatedNode;
  footer: RNAnimated.AnimatedNode;
  // what the sheet takes back of a lift that was switched under a raised keyboard, see keyboard-fit
  kept: RNAnimated.AnimatedNode;
  set: (mode: TrayKeyboardLiftMode, kept: number) => void;
};

export const createTrayKeyboardLiftSwitch = (
  first: TrayKeyboardLiftMode,
): TrayKeyboardLiftSwitch => {
  const value = new RNAnimated.Value(first);
  const mode = RNAnimated.modulo(value, MODES);

  return {
    sheet: mode.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }),
    footer: mode.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 0, 1] }),
    kept: RNAnimated.multiply(RNAnimated.subtract(value, mode), 1 / MODES),
    // whole points only, a part of one would read as another mode
    set: (next, kept) => value.setValue(Math.round(kept) * MODES + next),
  };
};

export const TrayKeyboardLiftSwitchContext =
  createContext<TrayKeyboardLiftSwitch | null>(null);

export const useTrayKeyboardLiftSwitch = (mode: TrayKeyboardLiftMode) => {
  const [liftSwitch] = useState(() => createTrayKeyboardLiftSwitch(mode));

  return liftSwitch;
};
