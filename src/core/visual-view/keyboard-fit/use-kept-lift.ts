import { useState } from "react";
import { TRAY_KEYBOARD_GAP } from "../../constants";
import type { TrayTransitionStart } from "../../transition-start";
import type { TrayKeyboardBoundary } from "../contexts";
import type { TrayKeyboardStepHold } from "../keyboard-step-hold";
import type { TrayKeyboardKeptLift } from "./contexts";

type KeptLiftParams = {
  enabled: boolean;
  boundary: TrayKeyboardBoundary;
  boundaryClock: TrayTransitionStart | undefined;
  stepHold: TrayKeyboardStepHold | null;
  keyboardHeightRef: { readonly current: number };
  roomRef: { readonly current: number };
};

// derived state so the lift changes in the render that switches the mode
export const useTrayKeyboardKeptLift = ({
  enabled,
  boundary,
  boundaryClock,
  stepHold,
  keyboardHeightRef,
  roomRef,
}: KeptLiftParams) => {
  const [keptLift, setKeptLift] = useState<TrayKeyboardKeptLift>({
    follows: enabled,
    generation: 0,
    from: 0,
    to: 0,
  });

  if (keptLift.follows !== enabled) {
    // how far the switch moves the sheet right now
    const lifted =
      boundary.stays && stepHold !== null && keyboardHeightRef.current > 0
        ? // the switch takes whole points
          Math.round(
            Math.min(
              keyboardHeightRef.current - TRAY_KEYBOARD_GAP,
              roomRef.current,
            ),
          )
        : 0;

    setKeptLift({
      follows: enabled,
      generation: boundaryClock?.generation ?? 0,
      from: keptLift.to,
      to: keptLift.to + (enabled ? lifted : -lifted),
    });
  }

  return keptLift;
};
