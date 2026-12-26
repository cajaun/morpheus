import { useCallback, useContext, useMemo, useRef, useState } from "react";
import { Animated as RNAnimated, Easing as RNEasing } from "react-native";
import {
  KeyboardController,
  KeyboardEvents,
} from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useProfiledTrayEffect,
  useProfiledTrayLayoutEffect,
} from "../../../telemetry/tray-layout-effect-profiler";
import { TRAY_KEYBOARD_MAX_TRAVEL } from "../../animation/tray-keyboard-room";
import { MORPH_LAYOUT_DURATION, SHEET_EASING_POINTS } from "../../constants";
import { registerTrayKeyboardCloseHold } from "../../keyboard-close-hold";
import {
  TrayKeyboardLeavingContext,
  type TrayKeyboardBoundary,
} from "../contexts";
import type { useTrayKeyboardMotion } from "../keyboard-motion";
import { useTrayKeyboardRoomSwitch } from "../keyboard-room-switch";
import type { TrayKeyboardStepHold } from "../keyboard-step-hold";
import type { TrayKeyboardSheet } from "./contexts";
import {
  resolveTrayKeyboardOverlap,
  resolveTrayKeyboardRoom,
} from "./sheet-room";

type SheetRoomParams = {
  enabled: boolean;
  visible: boolean;
  // the tray's id while it can close held on the keyboard
  closeHoldId?: string;
  boundary: TrayKeyboardBoundary;
  stepHold: TrayKeyboardStepHold | null;
  motion: Pick<ReturnType<typeof useTrayKeyboardMotion>, "hold" | "release">;
};

// tracks how far the sheet can rise above the keyboard and what the footer then covers
export const useTrayKeyboardSheetRoom = ({
  enabled,
  visible,
  closeHoldId,
  boundary,
  stepHold,
  motion: { hold, release },
}: SheetRoomParams) => {
  const { top: safeAreaTop } = useSafeAreaInsets();
  const boundaryMovingRef = useRef(boundary.moving);
  boundaryMovingRef.current = boundary.moving;
  const roomRef = useRef(TRAY_KEYBOARD_MAX_TRAVEL);
  const [room] = useState(() => new RNAnimated.Value(TRAY_KEYBOARD_MAX_TRAVEL));
  const roomSwitch = useTrayKeyboardRoomSwitch();
  // the part of the room that sits on the switch
  const roomChangeRef = useRef(0);
  const roomShift = stepHold?.layout?.room;
  const roomStepRef = stepHold?.roomStepRef;
  // the step that went without its layout animation and the height it reported meanwhile
  const skippedStepRef = useRef(0);
  const reportedHeightRef = useRef<number | null>(null);
  const keyboardHeightRef = useRef(0);
  // the values are known to be at their end only when the keyboard is fully up
  const keyboardShownRef = useRef(false);
  // closing at the size the keyboard left it
  const heldRef = useRef(false);
  const [tall, setTall] = useState(false);
  const [overlap, setOverlap] = useState(0);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  const leavingRef = useRef(false);
  leavingRef.current = useContext(TrayKeyboardLeavingContext);
  // the next step's room waits for the keyboard to be gone
  const pendingRoomRef = useRef<number | null>(null);

  const syncOverlap = useCallback(() => {
    if (heldRef.current) {
      return;
    }

    setOverlap(
      enabledRef.current
        ? resolveTrayKeyboardOverlap(keyboardHeightRef.current, roomRef.current)
        : 0,
    );
  }, []);

  const reportSheetHeight = useCallback(
    (sheetHeight: number) => {
      if (heldRef.current) {
        return;
      }

      // sheets with room to spare share one value so an ordinary step change does nothing here
      const next = Math.min(
        TRAY_KEYBOARD_MAX_TRAVEL,
        resolveTrayKeyboardRoom(sheetHeight, safeAreaTop),
      );

      pendingRoomRef.current = null;

      if (Math.abs(next - roomRef.current) <= 0.5) {
        return;
      }

      const keyboardVisible = KeyboardController.isVisible();
      const roomStep = roomStepRef?.current ?? 0;

      if (
        keyboardVisible &&
        roomShift &&
        roomStep > 0 &&
        roomStep !== skippedStepRef.current
      ) {
        // the sheet's layout animation brings the room along or says that it does not
        reportedHeightRef.current = sheetHeight;
        return;
      }

      if (keyboardVisible && leavingRef.current) {
        // changing the held distance here would move the sheet before the step starts
        pendingRoomRef.current = next;
        return;
      }

      roomRef.current = next;
      if (roomShift) {
        roomShift.room.value = next;
      }

      const value = next - roomChangeRef.current;

      if (keyboardVisible) {
        // the sheet resizes on its own curve with the keyboard up so the held distance changes on the same one
        RNAnimated.timing(room, {
          toValue: value,
          duration: MORPH_LAYOUT_DURATION,
          easing: RNEasing.bezier(...SHEET_EASING_POINTS),
          useNativeDriver: true,
        }).start();
      } else {
        room.setValue(value);
      }

      setTall(next < TRAY_KEYBOARD_MAX_TRAVEL);
      syncOverlap();
    },
    [room, roomShift, roomStepRef, safeAreaTop, syncOverlap],
  );

  const roomHandlersRef = stepHold?.roomHandlersRef;

  useProfiledTrayLayoutEffect(
    "core/visual-view/keyboard-fit#8",
    () => {
      if (!roomHandlersRef || !roomShift) {
        return;
      }

      roomShift.safeAreaTop.value = safeAreaTop;
      roomHandlersRef.current = {
        shifted: (next, change, back) => {
          roomRef.current = next;
          roomChangeRef.current = change;
          reportedHeightRef.current = null;
          // the two parts cancel out so the sheet travels on its own clock
          roomSwitch.set(change, back);
          // a sheet that gets short reaches past its raised edge until it has landed
          setTall((last) => last || next < TRAY_KEYBOARD_MAX_TRAVEL);
          syncOverlap();
        },
        landed: () => setTall(roomRef.current < TRAY_KEYBOARD_MAX_TRAVEL),
        skipped: () => {
          skippedStepRef.current = roomStepRef?.current ?? 0;

          if (reportedHeightRef.current !== null) {
            const height = reportedHeightRef.current;
            reportedHeightRef.current = null;
            reportSheetHeight(height);
          }
        },
      };

      return () => {
        roomHandlersRef.current = null;
      };
    },
    [
      reportSheetHeight,
      roomHandlersRef,
      roomShift,
      roomStepRef,
      roomSwitch,
      safeAreaTop,
      syncOverlap,
    ],
  );

  const remeasureRef = useRef<(() => void) | null>(null);
  const sheet = useMemo<TrayKeyboardSheet>(
    () => ({
      reportSheetHeight,
      holdsHeight: () =>
        enabledRef.current &&
        resolveTrayKeyboardOverlap(keyboardHeightRef.current, roomRef.current) >
          0,
      remeasureRef,
    }),
    [reportSheetHeight],
  );

  useProfiledTrayEffect(
    "core/visual-view/keyboard-fit#1",
    () => {
      const show = KeyboardEvents.addListener("keyboardWillShow", (event) => {
        keyboardHeightRef.current = event.height;
        syncOverlap();
      });
      const hide = KeyboardEvents.addListener("keyboardWillHide", () => {
        keyboardHeightRef.current = 0;
        keyboardShownRef.current = false;
        syncOverlap();
      });
      const shown = KeyboardEvents.addListener("keyboardDidShow", () => {
        keyboardShownRef.current = true;
      });
      // a sheet held at its height through a search fits its content again
      const hidden = KeyboardEvents.addListener("keyboardDidHide", () => {
        if (heldRef.current) {
          return;
        }

        const pending = pendingRoomRef.current;

        if (pending !== null) {
          // nothing is held with the keyboard down so this moves nothing
          pendingRoomRef.current = null;
          roomRef.current = pending;
          if (roomShift) {
            roomShift.room.value = pending;
          }
          room.setValue(pending - roomChangeRef.current);
          setTall(pending < TRAY_KEYBOARD_MAX_TRAVEL);
        }

        remeasureRef.current?.();
      });

      return () => {
        show.remove();
        hide.remove();
        shown.remove();
        hidden.remove();
      };
    },
    [room, roomShift, syncOverlap],
  );

  // the keyboard may already be up when a step enables this
  useProfiledTrayEffect("core/visual-view/keyboard-fit#2", syncOverlap, [
    enabled,
    syncOverlap,
  ]);

  // a sheet leaving fullscreen is told its target height because its own changes each frame
  useProfiledTrayLayoutEffect(
    "core/visual-view/keyboard-fit#3",
    () => {
      if (boundary.sheetHeight !== null) {
        reportSheetHeight(boundary.sheetHeight);
      }
    },
    [boundary.sheetHeight, reportSheetHeight],
  );

  useProfiledTrayLayoutEffect(
    "core/visual-view/keyboard-fit#4",
    () => {
      if (closeHoldId === undefined) {
        return;
      }

      return registerTrayKeyboardCloseHold(closeHoldId, {
        holds: () =>
          !heldRef.current &&
          keyboardShownRef.current &&
          !boundaryMovingRef.current &&
          sheet.holdsHeight(),
        hold: () => {
          heldRef.current = true;
          hold(keyboardHeightRef.current, () => {
            void KeyboardController.dismiss({
              keepFocus: false,
              animated: true,
            });
          });

          return Math.max(0, roomRef.current);
        },
      });
    },
    [closeHoldId, hold, sheet],
  );

  // a tray opened again before its close finished starts from the keyboard as it is
  useProfiledTrayLayoutEffect(
    "core/visual-view/keyboard-fit#5",
    () => {
      if (visible && heldRef.current) {
        heldRef.current = false;
        release();
        syncOverlap();
      }
    },
    [release, syncOverlap, visible],
  );

  return {
    sheet,
    room,
    roomRef,
    roomSwitch,
    keyboardHeightRef,
    heldRef,
    tall,
    overlap,
  };
};
