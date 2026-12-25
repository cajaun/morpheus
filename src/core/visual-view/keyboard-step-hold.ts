// a sheet step that brings up or puts away the keyboard changes the sheet's height on the keyboard's own animation, the sheet is laid out once at the taller of its two heights and a native-driven offset slides it behind its raised bottom edge, so iOS moves the top and the bottom on one curve
import { createContext, useCallback, useMemo, useRef, useState } from "react";
import { Animated as RNAnimated, Platform } from "react-native";
import {
  runOnUI,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { useProfiledTrayEffect } from "../../telemetry/tray-layout-effect-profiler";
import type { TrayKeyboardLayoutHold } from "../transition/keyboard-gate";

// iOS alone plays native-driven values inside the keyboard's animation, Android reports the keyboard frame by frame and the sheet follows that
export const TRAY_KEYBOARD_HOLDS_LAYOUT = Platform.OS === "ios";

export type TrayKeyboardStepHold = {
  // how far the sheet is offset with the keyboard up and with it down
  up: RNAnimated.Value;
  down: RNAnimated.Value;
  // the same distance taken back once the layout has it, so a sheet at rest is offset by nothing
  compensation: SharedValue<number>;
  // the sheet reaches past its bottom edge right now
  moving: boolean;
};

export const TrayKeyboardStepHoldContext =
  createContext<TrayKeyboardStepHold | null>(null);

export const useTrayKeyboardStepHold = (stepGeneration: number) => {
  const [up] = useState(() => new RNAnimated.Value(0));
  const [down] = useState(() => new RNAnimated.Value(0));
  const [tick] = useState(() => new RNAnimated.Value(0));
  // a new object every time, so landing always renders
  const [landed, setLanded] = useState({ generation: 0 });
  const stepGenerationRef = useRef(stepGeneration);
  stepGenerationRef.current = stepGeneration;
  const offsetRef = useRef(0);
  const inFlightRef = useRef(false);
  // what to start once native has a changed value
  const waitingRef = useRef<(() => void)[]>([]);
  // set while a changed value is on its way to native
  const confirmRef = useRef<(() => void) | null>(null);
  const generation = useSharedValue(0);
  const offset = useSharedValue(0);
  const compensation = useSharedValue(0);

  useProfiledTrayEffect("core/visual-view/keyboard-step-hold#1", () => {
    const confirm = () => confirmRef.current?.();
    const ids = [up, down].map((value) => value.addListener(confirm));

    return () => {
      up.removeListener(ids[0]);
      down.removeListener(ids[1]);
    };
  }, [down, up]);

  // offsets the end the keyboard is heading for, which weighs nothing where it is now, so this moves nothing by itself, then starts the keyboard
  const aim = useCallback(
    (keyboardTarget: number, next: number | undefined, start: () => void) => {
      if (next !== undefined) {
        offsetRef.current = next;
        inFlightRef.current = true;
      }

      const value = keyboardTarget === 1 ? up : down;
      const aimed = offsetRef.current;
      const current = (
        value as unknown as { __getValue: () => number }
      ).__getValue();

      // laying out twice in one step aims twice, and the first keyboard request still counts
      waitingRef.current.push(start);
      const startAll = () => {
        const starts = waitingRef.current;
        waitingRef.current = [];
        starts.forEach((waiting) => waiting());
      };

      if (Math.abs(current - aimed) < 0.001) {
        // an earlier change may still be on its way
        if (confirmRef.current === null) {
          startAll();
        }

        return;
      }

      const confirm = () => {
        if (confirmRef.current === confirm) {
          confirmRef.current = null;
          startAll();
        }
      };

      // the value reaches the main thread by a longer way than the keyboard's request, so the request waits for native to answer, setting the value also tells the listeners at once and that is not the answer
      confirmRef.current = null;
      value.setValue(aimed);
      confirmRef.current = confirm;
      // answers even if the listener never does
      RNAnimated.timing(tick, {
        toValue: 1,
        duration: 0,
        isInteraction: false,
        useNativeDriver: true,
      }).start(confirm);
    },
    [down, tick, up],
  );

  // the layout has the new height, both ends rest on the same offset so a keyboard moving on its own changes nothing
  const settle = useCallback(
    (settledOffset: number) => {
      offsetRef.current = settledOffset;
      inFlightRef.current = false;
      up.setValue(settledOffset);
      down.setValue(settledOffset);
      setLanded({ generation: stepGenerationRef.current });
    },
    [down, up],
  );

  // a step that kept its height has nothing to land
  const keyboardLanded = useCallback(() => {
    if (!inFlightRef.current) {
      const step = stepGenerationRef.current;
      setLanded((last) => (last.generation === step ? last : { generation: step }));
    }
  }, []);

  // a fullscreen boundary takes the sheet's frame over in the middle of a hold
  const finish = useCallback(() => {
    if (!inFlightRef.current) {
      return;
    }

    runOnUI(() => {
      "worklet";
      compensation.value = -offset.value;
    })();
    settle(offsetRef.current);
  }, [compensation, offset, settle]);

  const layout = useMemo<TrayKeyboardLayoutHold>(
    () => ({ generation, offset, compensation, onSettled: settle }),
    [compensation, generation, offset, settle],
  );
  const moving =
    TRAY_KEYBOARD_HOLDS_LAYOUT &&
    (inFlightRef.current ||
      (stepGeneration > 0 && landed.generation < stepGeneration));
  const context = useMemo<TrayKeyboardStepHold>(
    () => ({ up, down, compensation, moving }),
    [compensation, down, moving, up],
  );

  return { layout, context, aim, finish, keyboardLanded };
};
