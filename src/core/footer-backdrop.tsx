import React from "react";
import {
  processColor,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import {
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  TRAY_FOOTER_PADDING_TOP,
} from "./constants";

type AnimatedStyle = React.ComponentProps<typeof Animated.View>["style"];

// the top padding holds a fade so content dissolves instead of meeting a straight edge
export const resolveFooterBackingHeight = (
  frameHeight: number,
  paddingTop: number,
) => {
  "worklet";

  return Math.max(0, frameHeight - paddingTop);
};

// the fade overlaps the solid backing by a point so no seam shows where they meet
const FOOTER_FADE_OVERLAP = 1;

// fade the backing color's own opacity so it never passes through another color
export const resolveFooterFadeImage = (
  color: ViewStyle["backgroundColor"],
  // the edge where the color is solid
  edge: "top" | "bottom" = "bottom",
): string | undefined => {
  if (color == null) {
    return undefined;
  }

  const processed = processColor(color);

  if (typeof processed !== "number") {
    return undefined;
  }

  const alpha = ((processed >>> 24) & 255) / 255;
  const red = (processed >>> 16) & 255;
  const green = (processed >>> 8) & 255;
  const blue = processed & 255;
  const rgb = `${red}, ${green}, ${blue}`;

  return `linear-gradient(to ${edge}, rgba(${rgb}, 0), rgba(${rgb}, ${alpha}))`;
};

// a footer's background color moves off its padded frame onto its backing
export const splitFooterBackdrop = (
  style: StyleProp<ViewStyle>,
): { backdropColor: ViewStyle["backgroundColor"]; style: ViewStyle } => {
  const { backgroundColor, ...rest } = StyleSheet.flatten(style) ?? {};

  return { backdropColor: backgroundColor, style: rest };
};

// sits above the backing inside the footer's top padding
export const TrayFooterFade = ({
  color,
  direction = "bottom",
  style,
}: {
  color: ViewStyle["backgroundColor"];
  direction?: "top" | "bottom";
  style?: AnimatedStyle;
}) => {
  const image = resolveFooterFadeImage(color, direction);

  return image === undefined ? null : (
    <Animated.View
      pointerEvents="none"
      style={[styles.fade, { experimental_backgroundImage: image }, style]}
    />
  );
};

// a fullscreen footer rests above the screen's edge so its color carries on past it
export const TrayFooterTail = ({
  color,
}: {
  color: ViewStyle["backgroundColor"];
}) => (
  <View
    pointerEvents="none"
    style={[styles.tail, { backgroundColor: color }]}
  />
);

// the clipping frame bounds the backing's sides and bottom
export const TrayFooterBackdrop = ({
  color,
}: {
  color: ViewStyle["backgroundColor"];
}) =>
  color == null ? null : (
    <View
      pointerEvents="none"
      style={[styles.backdrop, { backgroundColor: color }]}
    >
      <TrayFooterFade color={color} />
    </View>
  );

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    left: -SCREEN_WIDTH,
    right: -SCREEN_WIDTH,
    bottom: -SCREEN_HEIGHT,
  },
  tail: {
    position: "absolute",
    top: "100%",
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT,
    marginTop: -FOOTER_FADE_OVERLAP,
  },
  fade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: "100%",
    height: TRAY_FOOTER_PADDING_TOP + FOOTER_FADE_OVERLAP,
    marginBottom: -FOOTER_FADE_OVERLAP,
  },
});
