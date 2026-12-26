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

// the offsets are counted in steps of these and the mode is the last remainder
const MODES = 4;
const KEPTS = 2048;
const NOTHING_KEPT = KEPTS / 2;

export type TrayKeyboardLiftSwitch = {
  // the whole sheet's and the fullscreen footer's share of the lift
  sheet: RNAnimated.AnimatedNode;
  footer: RNAnimated.AnimatedNode;
  // what the sheet takes back of a lift that was switched under a raised keyboard
  kept: RNAnimated.AnimatedNode;
  // what the sheet's clip takes back because it rose with the whole keyboard
  clipKept: RNAnimated.AnimatedNode;
  set: (mode: TrayKeyboardLiftMode, kept: number, clipKept: number) => void;
};

// whole points because a part of one would read as another mode and never negative because engines differ on its remainder
const pack = (mode: TrayKeyboardLiftMode, kept: number, clipKept: number) =>
  ((Math.round(clipKept) + NOTHING_KEPT) * KEPTS +
    Math.round(kept) +
    NOTHING_KEPT) *
    MODES +
  mode;

export const createTrayKeyboardLiftSwitch = (
  first: TrayKeyboardLiftMode,
): TrayKeyboardLiftSwitch => {
  const value = new RNAnimated.Value(pack(first, 0, 0));
  const mode = RNAnimated.modulo(value, MODES);
  const offsets = RNAnimated.multiply(
    RNAnimated.subtract(value, mode),
    1 / MODES,
  );
  const kept = RNAnimated.modulo(offsets, KEPTS);

  return {
    sheet: mode.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }),
    footer: mode.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 0, 1] }),
    kept: RNAnimated.subtract(kept, NOTHING_KEPT),
    clipKept: RNAnimated.subtract(
      RNAnimated.multiply(RNAnimated.subtract(offsets, kept), 1 / KEPTS),
      NOTHING_KEPT,
    ),
    set: (...next) => value.setValue(pack(...next)),
  };
};

export const TrayKeyboardLiftSwitchContext =
  createContext<TrayKeyboardLiftSwitch | null>(null);

export const useTrayKeyboardLiftSwitch = (mode: TrayKeyboardLiftMode) => {
  const [liftSwitch] = useState(() => createTrayKeyboardLiftSwitch(mode));

  return liftSwitch;
};
