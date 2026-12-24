import type { SharedValue } from "react-native-reanimated";

// below 1, which reads as a settled boundary
const MAX_REVERSED_PROGRESS = 0.999;

// a boundary turned around partway swaps its two ends, so the frame on screen is the same distance from the other one
export const resolveReversedBoundaryProgress = (progress: number) => {
  "worklet";

  return Math.min(MAX_REVERSED_PROGRESS, Math.max(0, 1 - progress));
};

// the progress a new boundary holds until its clock starts, 0 from a settled frame and the frame on screen when it turns an unfinished boundary around
export const holdBoundaryStart = (
  morphProgress: SharedValue<number>,
  completedGeneration: SharedValue<number>,
  previousBoundaryGeneration: number,
) => {
  "worklet";

  morphProgress.value =
    completedGeneration.value < previousBoundaryGeneration
      ? resolveReversedBoundaryProgress(morphProgress.value)
      : 0;
};
