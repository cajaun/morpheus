import type { View } from "react-native";
import {
  measure,
  type AnimatedRef,
  type SharedValue,
} from "react-native-reanimated";

// Reanimated's own UI-runtime function, it runs the pending styles and commits them, Reanimated calls it after every event, it is not public, so a version without it reads as a commit that did not go through
type UIRuntimeGlobals = {
  __mapperRun?: () => void;
};

// writes every pending style to the native views before it returns and tells whether they got there, Reanimated holds its commits back while a React commit is on its way to the screen, the probe is a hidden view whose measured height follows each commit
export const commitPendingStyles = (
  probe: SharedValue<number>,
  probeRef: AnimatedRef<View>,
) => {
  "worklet";

  const runtime = globalThis as unknown as UIRuntimeGlobals;

  if (typeof runtime.__mapperRun !== "function") {
    return false;
  }

  const mark = (probe.value % 100) + 1;

  probe.value = mark;
  runtime.__mapperRun();

  const committed = measure(probeRef);

  return committed !== null && Math.abs(committed.height - mark) < 0.5;
};
