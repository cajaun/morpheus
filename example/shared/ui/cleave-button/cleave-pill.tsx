import { Text } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import { trayDemoText } from "@/shared/theme/tokens";
import { BUTTON_HEIGHT, PIXEL_RATIO } from "./metrics";
import type { ResolvedAction } from "./types";

// a pill spanning left to right in row coordinates, drawn as two caps and a stretched middle since an animated width trips the React Native layout asserts
export const CleavePill = ({
  action,
  left,
  right,
  progress,
  restWidth,
  anchor = "left",
  uncovered = false,
}: {
  action: ResolvedAction;
  left: SharedValue<number>;
  right: SharedValue<number>;
  progress: SharedValue<number>;
  restWidth: number;
  // the pill's frame inside its tap area, which sits at the row's left or right edge
  anchor?: "left" | "right";
  // sits still at full size beneath the primary, scaling it would make its straight edges jump by whole pixels and blur its label
  uncovered?: boolean;
}) => {
  const height = BUTTON_HEIGHT;
  const middleWidth = restWidth - height;

  // hidden while whole so it never shows around a pressed primary
  const pillStyle = useAnimatedStyle(() => ({
    opacity: uncovered && progress.get() <= 0 ? 0 : 1,
  }));
  const leftCapStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: left.get() }],
  }));
  const middleStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: left.get() },
      {
        scaleX: Math.max(0, right.get() - left.get() - height) / middleWidth,
      },
    ],
  }));
  const rightCapStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: right.get() - restWidth }],
  }));
  const labelStyle = useAnimatedStyle(() => {
    const offset = (left.get() + right.get()) / 2 - restWidth / 2;

    return {
      transform: [
        {
          // a still label lands on whole pixels to stay sharp
          translateX: uncovered
            ? Math.round(offset * PIXEL_RATIO) / PIXEL_RATIO
            : offset,
        },
      ],
    };
  });

  const cap = {
    backgroundColor: action.backgroundColor,
    borderRadius: height / 2,
    height,
    position: "absolute" as const,
    width: height,
  };

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          [anchor]: 0,
          width: restWidth,
          height,
        },
        pillStyle,
      ]}
    >
      <Animated.View style={[cap, { left: 0 }, leftCapStyle]} />
      <Animated.View
        style={[
          {
            backgroundColor: action.backgroundColor,
            height,
            left: height / 2,
            position: "absolute",
            transformOrigin: "left",
            width: middleWidth,
          },
          middleStyle,
        ]}
      />
      <Animated.View
        style={[cap, { left: restWidth - height }, rightCapStyle]}
      />
      <Animated.View
        style={[
          {
            alignItems: "center",
            height,
            justifyContent: "center",
            position: "absolute",
            width: restWidth,
          },
          labelStyle,
        ]}
      >
        <Text
          className={action.className}
          style={[
            trayDemoText.Button,
            { color: action.textColor },
            action.textStyle,
          ]}
        >
          {action.label}
        </Text>
      </Animated.View>
    </Animated.View>
  );
};
