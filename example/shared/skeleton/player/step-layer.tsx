import { memo } from "react";
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import { PHONE_WIDTH } from "../metrics";
import type { SkeletonStep } from "../types";
import { StepFrame } from "./step-frame";
import type { Point } from "./track";

// a step's content, fading or sliding in on its number and out after the last stop it stays for
export const StepLayer = memo(function StepLayer({
  step,
  index,
  last,
  count,
  clock,
  position,
  onHeight,
  onTap,
}: {
  step: SkeletonStep;
  index: number;
  last: number;
  count: number;
  clock: SharedValue<number>;
  position: SharedValue<number>;
  onHeight: (index: number, height: number) => void;
  onTap: (index: number, point: Point) => void;
}) {
  const number = index + 1;
  const slides = step.slides === true;
  const style = useAnimatedStyle(() => {
    // the first step rides in with the sheet and the last one leaves with it
    const at = position.value;
    const offset =
      (number === 1 && at < 1) || (last === count && at > count)
        ? 0
        : at < number
          ? at - number
          : Math.max(0, at - last);

    return {
      opacity: interpolate(
        Math.abs(offset),
        [0, 1],
        [1, 0],
        Extrapolation.CLAMP,
      ),
      transform: [
        {
          translateX:
            slides && offset < 0 ? -Math.max(offset, -1) * PHONE_WIDTH : 0,
        },
      ],
    };
  });

  return (
    <Animated.View style={[{ left: 0, position: "absolute", top: 0 }, style]}>
      <StepFrame
        frame={step}
        clock={clock}
        number={number}
        onHeight={(height) => onHeight(index, height)}
        onTap={(point) => onTap(index, point)}
      />
    </Animated.View>
  );
});
