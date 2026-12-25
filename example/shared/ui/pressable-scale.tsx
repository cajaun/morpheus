import React from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export type PressableScaleProps = {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  className?: string;
  layout?: React.ComponentProps<typeof Animated.View>["layout"];
};

const ANIMATION_DURATION = 250;

// press-in starts on the touch-down frame, a quick tap releases in under 100 ms so a delayed press-in never shows
const PRESS_IN_DURATION = 120;

const TAP_MAX_DISTANCE = 8;

const PressableScale: React.FC<PressableScaleProps> = ({
  children,
  onPress,
  style,
  className,
  layout,
}) => {
  const active = useSharedValue(false);

  const gesture = Gesture.Tap()
    .maxDuration(4000)
    .maxDistance(TAP_MAX_DISTANCE)
    .onBegin(() => {
      active.value = true;
    })
    .onEnd((_event, success) => {
      active.value = false;

      if (success && onPress) {
        scheduleOnRN(onPress);
      }
    })
    .onFinalize(() => {
      active.value = false;
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        scale: active.value
          ? withTiming(0.95, {
              duration: PRESS_IN_DURATION,
              easing: Easing.bezier(0.4, 0, 0.2, 1),
            })
          : withTiming(1, {
              duration: ANIMATION_DURATION,
              easing: Easing.bezier(0.4, 0, 0.2, 1),
            }),
      },
    ],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        className={className}
        layout={layout}
        style={[style, animatedStyle]}
      >
        {children}
      </Animated.View>
    </GestureDetector>
  );
};

export { PressableScale };
