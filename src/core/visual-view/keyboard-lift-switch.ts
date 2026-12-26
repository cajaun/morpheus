// one packed value because a frame between two native writes would show half a switch
import { createContext, useState } from "react";
import { Animated as RNAnimated } from "react-native";

export const TRAY_LIFTS_NOTHING = 0;
export const TRAY_LIFTS_SHEET = 1;
// a fullscreen step's shell stays and only its footer rises
export const TRAY_LIFTS_FOOTER = 2;

export type TrayKeyboardLiftMode =
  | typeof TRAY_LIFTS_NOTHING
  | typeof TRAY_LIFTS_SHEET
  | typeof TRAY_LIFTS_FOOTER;

// the kept offset is counted in steps of this and the mode is the remainder
const MODES = 4;

export type TrayKeyboardLiftSwitch = {
  // the whole sheet's and the fullscreen footer's share of the lift
  sheet: RNAnimated.AnimatedNode;
  footer: RNAnimated.AnimatedNode;
  // what the sheet takes back of a lift that was switched under a raised keyboard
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
    // a part of a point would read as another mode
    set: (next, kept) => value.setValue(Math.round(kept) * MODES + next),
  };
};

export const TrayKeyboardLiftSwitchContext =
  createContext<TrayKeyboardLiftSwitch | null>(null);

export const useTrayKeyboardLiftSwitch = (mode: TrayKeyboardLiftMode) => {
  const [liftSwitch] = useState(() => createTrayKeyboardLiftSwitch(mode));

  return liftSwitch;
};
