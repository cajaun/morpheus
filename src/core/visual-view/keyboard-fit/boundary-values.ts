import { HORIZONTAL_MARGIN } from "../../constants";
import { resolveBoundaryProgress } from "../../animation/frame-style-math";
import { resolveTrayKeyboardHeldTop } from "../../animation/tray-keyboard-journey";
import type { TrayKeyboardLayoutHold } from "../../transition/keyboard-gate";
import type { TrayTransitionStart } from "../../transition-start";
import { type TrayKeyboardKeptLift } from "./contexts";

// takes the clock as an argument because reanimated never sees the values a helper closes over
const resolveAcrossBoundary = (
  clock: TrayTransitionStart | undefined,
  from: number,
  to: number,
) => {
  "worklet";

  if (from === to || !clock?.morphProgress) {
    return to;
  }

  return (
    from +
    (to - from) *
      resolveBoundaryProgress(
        clock.morphProgress.value,
        clock.generation,
        clock.startedGeneration.value,
        clock.layoutStartedGeneration.value,
        clock.completedGeneration.value,
        clock.fullScreenChanged,
      )
  );
};

export const resolveKeptLift = (
  lift: TrayKeyboardKeptLift | null,
  clock: TrayTransitionStart | undefined,
  hold: TrayKeyboardLayoutHold | undefined,
) => {
  "worklet";

  if (lift === null) {
    return 0;
  }

  if (
    lift.from !== lift.to &&
    clock?.generation === lift.generation &&
    resolveTrayKeyboardHeldTop(hold) !== null
  ) {
    // the shell's native offset makes up for it until both land
    return lift.from;
  }

  if (clock?.generation !== lift.generation) {
    return lift.to;
  }

  return resolveAcrossBoundary(clock, lift.from, lift.to);
};

export const resolveShellInset = (
  clock: TrayTransitionStart | undefined,
  fromFullScreen: boolean,
  toFullScreen: boolean,
) => {
  "worklet";

  const from = fromFullScreen ? 0 : HORIZONTAL_MARGIN;
  const to = toFullScreen ? 0 : HORIZONTAL_MARGIN;

  return resolveAcrossBoundary(clock, from, to);
};
