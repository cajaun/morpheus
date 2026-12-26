import { Easing, withTiming, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { MORPH_LAYOUT_DURATION, SHEET_EASING_POINTS } from "../constants";
import {
  type TrayKeyboardGate,
  withTrayTransitionStart,
} from "../transition-start";

type TrayLayoutWithoutResizeParams = {
  transitionGeneration: number;
  transitionStartedAt: SharedValue<number>;
  transitionStartedGeneration: SharedValue<number>;
  transitionLayoutStartedGeneration: SharedValue<number>;
  transitionCompletedGeneration: SharedValue<number>;
  morphProgress: SharedValue<number>;
  keyboardGate?: TrayKeyboardGate;
  onComplete?: (finishedAt: number, transitionGeneration: number) => void;
};

// a step at an unchanged height gets no native layout so this participant runs the clock instead
export const startTrayLayoutWithoutResize = ({
  transitionGeneration,
  transitionStartedAt,
  transitionStartedGeneration,
  transitionLayoutStartedGeneration,
  transitionCompletedGeneration,
  morphProgress,
  keyboardGate,
  onComplete,
}: TrayLayoutWithoutResizeParams) => {
  if (
    transitionGeneration <= 0 ||
    transitionLayoutStartedGeneration.value >= transitionGeneration ||
    transitionCompletedGeneration.value >= transitionGeneration
  ) {
    return false;
  }

  if (
    keyboardGate?.onLayoutReady &&
    keyboardGate.armedGeneration.value === transitionGeneration
  ) {
    keyboardGate.onLayoutReady(transitionGeneration);
  }

  morphProgress.value = withTrayTransitionStart(
    withTiming(
      1,
      {
        duration: MORPH_LAYOUT_DURATION,
        easing: Easing.bezier(...SHEET_EASING_POINTS),
      },
      (finished) => {
        "worklet";

        if (finished && onComplete) {
          scheduleOnRN(onComplete, performance.now(), transitionGeneration);
        }
      },
    ),
    transitionStartedGeneration,
    transitionStartedAt,
    transitionLayoutStartedGeneration,
    transitionCompletedGeneration,
    transitionGeneration,
    "layout",
    undefined,
    false,
    false,
    keyboardGate,
  );

  return true;
};
