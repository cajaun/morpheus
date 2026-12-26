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
    clipTo: 0,
  });

  if (keptLift.follows !== enabled) {
    // how far the switch moves the clip and the sheet right now in whole points
    const raised =
      boundary.stays && stepHold !== null && keyboardHeightRef.current > 0
        ? Math.round(keyboardHeightRef.current - TRAY_KEYBOARD_GAP)
        : 0;
    const lifted = Math.min(raised, Math.round(roomRef.current));

    setKeptLift({
      follows: enabled,
      generation: boundaryClock?.generation ?? 0,
      from: keptLift.to,
      to: keptLift.to + (enabled ? lifted : -lifted),
      clipTo: keptLift.clipTo + (enabled ? raised : -raised),
    });
  }

  return keptLift;
};
