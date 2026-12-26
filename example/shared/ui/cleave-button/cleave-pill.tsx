import { Text } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import { trayDemoText } from "@/shared/theme/tokens";
import { BUTTON_HEIGHT, PIXEL_RATIO } from "./metrics";
import type { ResolvedAction } from "./types";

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
  anchor?: "left" | "right";
  uncovered?: boolean;
}) => {
  const height = BUTTON_HEIGHT;
  const middleWidth = restWidth - height;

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
