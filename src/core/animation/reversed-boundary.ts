import type { SharedValue } from "react-native-reanimated";

// stays below 1 because 1 reads as a settled boundary
const MAX_REVERSED_PROGRESS = 0.999;

// turning a boundary around swaps its ends so the frame on screen is the same distance away
export const resolveReversedBoundaryProgress = (progress: number) => {
  "worklet";

  return Math.min(MAX_REVERSED_PROGRESS, Math.max(0, 1 - progress));
};

// a new boundary holds 0 from a settled frame or the frame on screen when it turns one around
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
