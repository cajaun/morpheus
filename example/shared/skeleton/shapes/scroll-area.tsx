import type { ReactNode } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useDrawing } from "../player/drawing-context";
import { DRAG_DISTANCE, dragAt } from "../player/timing";

const BLEED = 14;

export const ScrollArea = ({
  children,
  gap = 0,
}: {
  children: ReactNode;
  gap?: number;
}) => {
  const { clock, number } = useDrawing();
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: -DRAG_DISTANCE * dragAt(clock.value, number) }],
  }));

  return (
    <View
      style={{
        flex: 1,
        marginHorizontal: -BLEED,
        overflow: "hidden",
        paddingHorizontal: BLEED,
      }}
    >
      <Animated.View style={[{ gap }, style]}>{children}</Animated.View>
    </View>
  );
};
