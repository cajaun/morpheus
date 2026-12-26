// a sheet step that brings up or puts away the keyboard changes the sheet's height on the keyboard's own animation, the sheet is laid out once at the taller of its two heights and a native-driven offset slides it behind its raised bottom edge, so the top and the bottom move on one curve, iOS plays them inside the keyboard's animation and Android as it reports the keyboard's position
import { createContext, useCallback, useMemo, useRef, useState } from "react";
import {
  Animated as RNAnimated,
  Easing as RNEasing,
  Platform,
} from "react-native";
import {
  runOnUI,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { useProfiledTrayEffect } from "../../telemetry/tray-layout-effect-profiler";
import {
  FULL_SCREEN_LAYOUT_DURATION,
  FULL_SCREEN_SHELL_EASING_POINTS,
} from "../constants";
import { TRAY_KEYBOARD_MAX_TRAVEL } from "../animation/tray-keyboard-room";
import type {
  TrayKeyboardLayoutHold,
  TrayKeyboardRoomShift,
} from "../transition/keyboard-gate";

// the web has no keyboard to follow
export const TRAY_KEYBOARD_HOLDS_LAYOUT = Platform.OS !== "web";
// iOS gives the keyboard's end as it starts, Android its position on every frame
const REPORTS_KEYBOARD_FRAMES = Platform.OS === "android";

type TrayClipGlideRef = {
  current: { value: RNAnimated.Value; to: number } | null;
};

// the fit region's side of a step that keeps the keyboard, see tray-keyboard-room
type TrayKeyboardRoomHandlers = {
  shifted: (room: number, change: number, back: number) => void;
  landed: () => void;
  skipped: () => void;
};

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
  layout?: TrayKeyboardLayoutHold;
  // the clip that glides along with the shell, see keyboard-fit
  clipGlideRef?: TrayClipGlideRef;
  // the step whose sheet brings its room along, 0 for any other
  roomStepRef?: { current: number };
  roomHandlersRef?: { current: TrayKeyboardRoomHandlers | null };
};

export const TrayKeyboardStepHoldContext =
  createContext<TrayKeyboardStepHold | null>(null);

const valueOf = (value: RNAnimated.Value) =>
  (value as unknown as { __getValue: () => number }).__getValue();

export const useTrayKeyboardStepHold = (
  stepGeneration: number,
  roomStepGeneration = 0,
) => {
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
  const inFlightRef = useRef<
    "sheet" | "boundary" | "turned" | null
  >(null);
  // what to start once native has the changed values, and the values it has not answered for yet
  const waitingRef = useRef<(() => void)[]>([]);
  const unansweredRef = useRef(new Set<RNAnimated.Value>());
  const aimRef = useRef(0);
  const clipGlideRef = useRef<{ value: RNAnimated.Value; to: number } | null>(
    null,
  );
  // the end a native clock is on its way to, and the landing that waits for it
  const glideRef = useRef<{
    offset: number;
    contentOffset: number;
    landed: boolean;
  } | null>(null);
  const glideGeneration = useSharedValue(0);
  const glideShift = useSharedValue(0);
  const glideShiftGeneration = useSharedValue(0);
  const roomStepRef = useRef(0);
  roomStepRef.current = roomStepGeneration;
  const roomHandlersRef = useRef<TrayKeyboardRoomHandlers | null>(null);
  const roomGeneration = useSharedValue(0);
  const roomFrom = useSharedValue(0);
  const roomTo = useSharedValue(0);
  const roomValue = useSharedValue(TRAY_KEYBOARD_MAX_TRAVEL);
  const roomChange = useSharedValue(0);
  const roomSafeAreaTop = useSharedValue(0);
  const room = useMemo<TrayKeyboardRoomShift>(
    () => ({
      generation: roomGeneration,
      from: roomFrom,
      to: roomTo,
      room: roomValue,
      change: roomChange,
      safeAreaTop: roomSafeAreaTop,
      onShifted: (...shifted) => roomHandlersRef.current?.shifted(...shifted),
      onLanded: () => roomHandlersRef.current?.landed(),
      onSkipped: () => roomHandlersRef.current?.skipped(),
    }),
    [roomChange, roomFrom, roomGeneration, roomSafeAreaTop, roomTo, roomValue],
  );
  const generation = useSharedValue(0);
  const offset = useSharedValue(0);
  const compensation = useSharedValue(0);
  const contentOffset = useSharedValue(0);
  const contentCompensation = useSharedValue(0);
  const frameTop = useSharedValue(-1);
  const contentTop = useSharedValue(0);
  const heldGeneration = useSharedValue(0);
  const unfinished = useSharedValue(0);
  const heading = useSharedValue(0);
  const aimed = useSharedValue(0);
  const rest = useSharedValue(0);
  const aimedContent = useSharedValue(0);
  const restContent = useSharedValue(0);
  const turnedTo = useSharedValue(-1);
  const holdsFrame = useSharedValue(0);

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

      if (next === undefined && inFlightRef.current === "turned") {
        // the keyboard is partway and both ends weigh something, they stay until it lands
        startWaiting();
        return;
      }

      const ends: [RNAnimated.Value, number][] = [
        [keyboardTarget === 1 ? up : down, offsetRef.current],
        [keyboardTarget === 1 ? contentUp : contentDown, contentOffsetRef.current],
      ];
      const changed = ends.filter(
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
      const glide = glideRef.current;

      if (
        glide !== null &&
        glide.offset === settledOffset &&
        glide.contentOffset === settledContentOffset
      ) {
        // the native clock may have a frame or two to go, the layout and the offset add up the same either way
        glide.landed = true;
        return;
      }

      glideRef.current = null;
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

  // plays the offset on a native clock, for a fullscreen boundary with a keyboard that does not move
  const glide = useCallback(
    (nextOffset: number, nextContentOffset: number, onStarted: () => void) => {
      const next = {
        offset: nextOffset,
        contentOffset: nextContentOffset,
        landed: false,
      };
      const timing = {
        duration: FULL_SCREEN_LAYOUT_DURATION,
        easing: RNEasing.bezier(...FULL_SCREEN_SHELL_EASING_POINTS),
        isInteraction: false,
        useNativeDriver: true,
      } as const;

      glideRef.current = next;
      offsetRef.current = nextOffset;
      contentOffsetRef.current = nextContentOffset;
      inFlightRef.current = "boundary";
      RNAnimated.timing(contentUp, {
        ...timing,
        toValue: nextContentOffset,
      }).start();

      if (clipGlideRef.current) {
        RNAnimated.timing(clipGlideRef.current.value, {
          ...timing,
          toValue: clipGlideRef.current.to,
        }).start();
      }

      RNAnimated.timing(up, { ...timing, toValue: nextOffset }).start(() => {
        if (glideRef.current !== next) {
          return;
        }

        glideRef.current = null;

        if (next.landed) {
          settle(nextOffset, nextContentOffset);
        }
      });
      onStarted();
    },
    [contentUp, settle, up],
  );

  const turn = useCallback((nextOffset: number, nextContentOffset: number) => {
    offsetRef.current = nextOffset;
    contentOffsetRef.current = nextContentOffset;
    inFlightRef.current = "turned";
  }, []);

  // a boundary that goes without native, its clip has nowhere to go
  const passed = useCallback(() => {
    clipGlideRef.current?.value.setValue(clipGlideRef.current.to);

    if (inFlightRef.current === null) {
      setLanded({ generation: stepGenerationRef.current });
    }
  }, []);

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
      unfinished.value = 0;
      turnedTo.value = -1;
    })();
    settle(offsetRef.current, contentOffsetRef.current);
  }, [compensation, offset, settle, turnedTo, unfinished]);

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
      reportsFrames: REPORTS_KEYBOARD_FRAMES,
      journey: {
        unfinished,
        heading,
        aimed,
        rest,
        aimedContent,
        restContent,
        turnedTo,
        holdsFrame,
      },
      glide: {
        generation: glideGeneration,
        shift: glideShift,
        shiftGeneration: glideShiftGeneration,
      },
      room,
      onSettled: settle,
      onTurned: turn,
    }),
    [
      aimed,
      aimedContent,
      glideGeneration,
      glideShift,
      glideShiftGeneration,
      heading,
      holdsFrame,
      rest,
      restContent,
      room,
      turn,
      turnedTo,
      unfinished,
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
    () => ({
      up,
      down,
      compensation,
      contentUp,
      contentDown,
      moving,
      layout,
      clipGlideRef,
      roomStepRef,
      roomHandlersRef,
    }),
    [compensation, contentDown, contentUp, down, layout, moving, up],
  );

  return { layout, context, aim, glide, passed, finish, keyboardLanded };
};
