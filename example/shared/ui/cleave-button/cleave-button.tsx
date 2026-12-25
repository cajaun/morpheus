import React, { useLayoutEffect, useRef } from "react";
import { useTrayMorphProgress } from "react-native-morpheus";
import {
  interpolate,
  type SharedValue,
  useDerivedValue,
  useSharedValue,
} from "react-native-reanimated";
import { CleaveButtonView } from "./cleave-button-view";
import type { CleaveButtonProps } from "./types";

const isSharedValue = (
  value: SharedValue<number> | number | undefined,
): value is SharedValue<number> =>
  typeof value === "object" && value !== null && "value" in value;

// one primary that splits to uncover a secondary beneath it, Continue and Cancel by default
export const CleaveButton: React.FC<CleaveButtonProps> = (props) => {
  const split = resolveSplit(props);

  return props.splitProgress !== undefined ? (
    <CleaveButtonFromProgress {...props} split={split} />
  ) : (
    <CleaveButtonFromMorph {...props} split={split} />
  );
};

const resolveSplit = ({
  split,
  step = 0,
  totalSteps = 1,
}: CleaveButtonProps) => {
  if (split !== undefined) {
    return split;
  }

  const isLastStep = totalSteps > 0 && step >= totalSteps - 1;

  return step > 0 && !isLastStep;
};

// a step change sets where the split starts and ends and the tray morph carries it
const CleaveButtonFromMorph = (
  props: CleaveButtonProps & { split: boolean },
) => {
  const { split, step = 0 } = props;
  const morphProgress = useTrayMorphProgress();
  const initial = split ? 1 : 0;
  const from = useSharedValue(initial);
  const to = useSharedValue(initial);
  const previousRef = useRef({ step, target: initial });

  useLayoutEffect(() => {
    const target = split ? 1 : 0;
    const previous = previousRef.current;

    if (previous.step === step && previous.target === target) {
      return;
    }

    from.set(previous.target);
    to.set(target);
    previousRef.current = { step, target };
  }, [from, split, step, to]);

  const progress = useDerivedValue(() =>
    interpolate(morphProgress.get(), [0, 1], [from.get(), to.get()]),
  );

  return <CleaveButtonView {...props} progress={progress} />;
};

// an outside clock carries the split while the button is split, a button that never splits stays whole
const CleaveButtonFromProgress = (
  props: CleaveButtonProps & { split: boolean },
) => {
  const { split, splitProgress } = props;
  // which kind of clock it is is settled on the JS thread, the worklet only reads it
  const source = isSharedValue(splitProgress) ? splitProgress : null;
  const fixed = typeof splitProgress === "number" ? splitProgress : 1;
  const progress = useDerivedValue(() => {
    if (!split) {
      return 0;
    }

    return source ? source.get() : fixed;
  });

  return <CleaveButtonView {...props} progress={progress} />;
};
