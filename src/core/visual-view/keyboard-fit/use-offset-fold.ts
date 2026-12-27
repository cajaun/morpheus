import { useCallback, useRef, type RefObject } from "react";
import { runOnUI } from "react-native-reanimated";
import { useProfiledTrayLayoutEffect } from "../../../telemetry/tray-layout-effect-profiler";
import { foldTrayKeyboardOffsets } from "../../animation/tray-keyboard-journey";
import type { TrayKeyboardStepHold } from "../keyboard-step-hold";

// another switch still fits above this in what ios can read back
export const MOST_KEPT = 512;
const MOST_ROOM_BACK = 2048;

type OffsetFoldParams = {
  stepHold: TrayKeyboardStepHold | null;
  // what the lift switch takes back and how much of that the sheet's own offset has already
  keptTo: number;
  keptBaseRef: RefObject<number>;
  roomBackRef: RefObject<number>;
  heldRef: RefObject<boolean>;
  // writes the switches again without what was folded
  onFolded: (kept: number, roomBack: number) => void;
};

// moves what every trip leaves behind into the sheet's own offset before a switch runs out of room
export const useTrayKeyboardOffsetFold = ({
  stepHold,
  keptTo,
  keptBaseRef,
  roomBackRef,
  heldRef,
  onFolded,
}: OffsetFoldParams) => {
  const foldingRef = useRef(false);
  const layout = stepHold?.layout;
  const shift = stepHold?.shift;
  const moving = stepHold?.moving === true;

  const finish = useCallback(
    (folded: boolean, kept: number, roomBack: number) => {
      foldingRef.current = false;

      if (folded) {
        // native adds up to the same before and after
        shift?.(kept + roomBack);
        onFolded(kept, roomBack);
      }
    },
    [onFolded, shift],
  );

  useProfiledTrayLayoutEffect(
    "core/visual-view/keyboard-fit#10",
    () => {
      if (!layout?.keptBase || !shift || moving || heldRef.current) {
        return;
      }

      const kept = keptTo - keptBaseRef.current;
      const roomBack = roomBackRef.current;

      if (
        foldingRef.current ||
        (Math.abs(kept) <= MOST_KEPT && Math.abs(roomBack) <= MOST_ROOM_BACK)
      ) {
        return;
      }

      foldingRef.current = true;
      runOnUI(foldTrayKeyboardOffsets)(layout, kept, roomBack, finish);
    },
    [finish, heldRef, keptBaseRef, keptTo, layout, moving, roomBackRef, shift],
  );
};
