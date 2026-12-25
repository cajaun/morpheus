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
  // the content's own offset inside the sheet, taken back by the safe area style
  contentUp: RNAnimated.Value;
  contentDown: RNAnimated.Value;
  // the sheet reaches past its bottom edge right now
  moving: boolean;
};

export const TrayKeyboardStepHoldContext =
  createContext<TrayKeyboardStepHold | null>(null);

const valueOf = (value: RNAnimated.Value) =>
  (value as unknown as { __getValue: () => number }).__getValue();

export const useTrayKeyboardStepHold = (stepGeneration: number) => {
  const [up] = useState(() => new RNAnimated.Value(0));
  const [down] = useState(() => new RNAnimated.Value(0));
  const [contentUp] = useState(() => new RNAnimated.Value(0));
  const [contentDown] = useState(() => new RNAnimated.Value(0));
  const [tick] = useState(() => new RNAnimated.Value(0));
  // a new object every time, so landing always renders
  const [landed, setLanded] = useState({ generation: 0 });
  const stepGenerationRef = useRef(stepGeneration);
  stepGenerationRef.current = stepGeneration;
  const offsetRef = useRef(0);
  const contentOffsetRef = useRef(0);
  const inFlightRef = useRef<"sheet" | "boundary" | null>(null);
  // what to start once native has the changed values, and the values it has not answered for yet
  const waitingRef = useRef<(() => void)[]>([]);
  const unansweredRef = useRef(new Set<RNAnimated.Value>());
  const aimRef = useRef(0);
  const generation = useSharedValue(0);
  const offset = useSharedValue(0);
  const compensation = useSharedValue(0);
  const contentOffset = useSharedValue(0);
  const contentCompensation = useSharedValue(0);
  const frameTop = useSharedValue(-1);
  const contentTop = useSharedValue(0);
  const heldGeneration = useSharedValue(0);

  const startWaiting = useCallback(() => {
    if (unansweredRef.current.size > 0) {
      return;
    }

    const starts = waitingRef.current;
    waitingRef.current = [];
    starts.forEach((start) => start());
  }, []);

  useProfiledTrayEffect("core/visual-view/keyboard-step-hold#1", () => {
    const values = [up, down, contentUp, contentDown];
    const ids = values.map((value) =>
      value.addListener(() => {
        if (unansweredRef.current.delete(value)) {
          startWaiting();
        }
      }),
    );

    return () => {
      values.forEach((value, index) => value.removeListener(ids[index]));
    };
  }, [contentDown, contentUp, down, startWaiting, up]);

  // offsets the end the keyboard is heading for, which weighs nothing where it is now, so this moves nothing by itself, then starts the keyboard
  const aim = useCallback(
    (
      keyboardTarget: number,
      next: number | undefined,
      // given by a fullscreen boundary only
      nextContent: number | undefined,
      start: () => void,
    ) => {
      if (next !== undefined) {
        offsetRef.current = next;
        contentOffsetRef.current = nextContent ?? contentOffsetRef.current;
        inFlightRef.current = nextContent === undefined ? "sheet" : "boundary";
      }

      // laying out twice in one step aims twice, and the first keyboard request still counts
      waitingRef.current.push(start);

      const aimed: [RNAnimated.Value, number][] = [
        [keyboardTarget === 1 ? up : down, offsetRef.current],
        [keyboardTarget === 1 ? contentUp : contentDown, contentOffsetRef.current],
      ];
      const changed = aimed.filter(
        ([value, target]) => Math.abs(valueOf(value) - target) >= 0.001,
      );

      if (changed.length === 0) {
        // an earlier change may still be on its way
        startWaiting();
        return;
      }

      // the values reach the main thread by a longer way than the keyboard's request, so the request waits for native to answer, setting a value also tells the listeners at once and that is not the answer
      changed.forEach(([value, target]) => {
        unansweredRef.current.delete(value);
        value.setValue(target);
      });
      changed.forEach(([value]) => unansweredRef.current.add(value));

      const aimId = ++aimRef.current;

      // answers even if the listeners never do
      RNAnimated.timing(tick, {
        toValue: 1,
        duration: 0,
        isInteraction: false,
        useNativeDriver: true,
      }).start(() => {
        if (aimRef.current === aimId) {
          unansweredRef.current.clear();
          startWaiting();
        }
      });
    },
    [contentDown, contentUp, down, startWaiting, tick, up],
  );

  // the layout has the new height, both ends rest on the same offset so a keyboard moving on its own changes nothing
  const settle = useCallback(
    (settledOffset: number, settledContentOffset: number) => {
      offsetRef.current = settledOffset;
      contentOffsetRef.current = settledContentOffset;
      inFlightRef.current = null;
      up.setValue(settledOffset);
      down.setValue(settledOffset);
      contentUp.setValue(settledContentOffset);
      contentDown.setValue(settledContentOffset);
      setLanded({ generation: stepGenerationRef.current });
    },
    [contentDown, contentUp, down, up],
  );

  // a step that kept its height has nothing to land
  const keyboardLanded = useCallback(() => {
    if (inFlightRef.current === null) {
      const step = stepGenerationRef.current;
      setLanded((last) => (last.generation === step ? last : { generation: step }));
    }
  }, []);

  // a fullscreen boundary takes the sheet's frame over in the middle of a sheet step, one boundary turning another around takes its offset along itself
  const finish = useCallback(() => {
    if (inFlightRef.current !== "sheet") {
      return;
    }

    runOnUI(() => {
      "worklet";
      compensation.value = -offset.value;
    })();
    settle(offsetRef.current, contentOffsetRef.current);
  }, [compensation, offset, settle]);

  const layout = useMemo<TrayKeyboardLayoutHold>(
    () => ({
      generation,
      offset,
      compensation,
      contentOffset,
      contentCompensation,
      frameTop,
      contentTop,
      heldGeneration,
      onSettled: settle,
    }),
    [
      compensation,
      contentCompensation,
      contentOffset,
      contentTop,
      frameTop,
      generation,
      heldGeneration,
      offset,
      settle,
    ],
  );
  const moving =
    TRAY_KEYBOARD_HOLDS_LAYOUT &&
    (inFlightRef.current !== null ||
      (stepGeneration > 0 && landed.generation < stepGeneration));
  const context = useMemo<TrayKeyboardStepHold>(
    () => ({ up, down, compensation, contentUp, contentDown, moving }),
    [compensation, contentDown, contentUp, down, moving, up],
  );

  return { layout, context, aim, finish, keyboardLanded };
};
