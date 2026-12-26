import {
  Animated as RNAnimated,
  StyleSheet,
  type ViewStyle,
} from "react-native";
import { ABSOLUTE_FILL, BORDER_RADIUS, SCREEN_HEIGHT } from "../../constants";

export const translate = (
  value: RNAnimated.AnimatedInterpolation<number> | RNAnimated.AnimatedNode,
) => ({ transform: [{ translateY: value }] }) as unknown as ViewStyle;

export const styles = StyleSheet.create({
  fill: ABSOLUTE_FILL,
  // as large as the view around it and open above
  clip: {
    position: "absolute",
    top: -SCREEN_HEIGHT,
    left: 0,
    right: 0,
    bottom: 0,
    // ios draws its continuous corner only when all four match
    borderRadius: BORDER_RADIUS,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  clipContent: {
    position: "absolute",
    top: SCREEN_HEIGHT,
    left: 0,
    right: 0,
    bottom: 0,
  },
});
