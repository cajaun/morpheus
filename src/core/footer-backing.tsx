import React, { useContext } from "react";
import { StyleSheet, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import {
  TrayShellTransitionContext,
  TraySheetLayoutAnimationContext,
} from "./visual-view/contexts";
import { TrayFooterFade, TrayFooterTail } from "./footer-backdrop";

type AnimatedStyle = React.ComponentProps<typeof Animated.View>["style"];

// drawn inside the sheet so its rounded edge clips what hangs from this zero height anchor
export const TraySheetBottomAnchor = ({
  style,
  children,
}: {
  style?: AnimatedStyle;
  children?: React.ReactNode;
}) => {
  const transition = useContext(TrayShellTransitionContext);
  const animatesLayout = useContext(TraySheetLayoutAnimationContext);

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.anchor, style]}
      layout={
        animatesLayout ? transition?.followerLayoutAnimationConfig : undefined
      }
    >
      {children}
    </Animated.View>
  );
};

// covers content behind the footer without a second rounded edge over the sheet's
export const TrayFixedFooterBacking = ({
  color,
  frameStyle,
  fadeStyle,
}: {
  color: ViewStyle["backgroundColor"];
  frameStyle: AnimatedStyle;
  fadeStyle?: AnimatedStyle;
}) =>
  color == null ? null : (
    <TraySheetBottomAnchor>
      <Animated.View
        style={[styles.backing, { backgroundColor: color }, frameStyle]}
      >
        <TrayFooterFade color={color} style={fadeStyle} />
        <TrayFooterTail color={color} />
      </Animated.View>
    </TraySheetBottomAnchor>
  );

const styles = StyleSheet.create({
  anchor: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 0,
    overflow: "visible",
  },
  backing: {
    position: "absolute",
    left: 0,
    right: 0,
  },
});
