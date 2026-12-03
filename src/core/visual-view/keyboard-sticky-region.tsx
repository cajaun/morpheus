import React from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import { ABSOLUTE_FILL, TRAY_KEYBOARD_GAP } from "../constants";
import { TrayKeyboardStickyContext } from "./contexts";

// reads the same UI-thread keyboard values the sheet follows, so the bottom edge and the sheet move on the same frame
export const TrayKeyboardStickyAnimatedRegion = React.memo(
  ({ enabled, children }: { enabled: boolean; children: React.ReactNode }) => {
    const keyboardStickyEnabled = React.useContext(TrayKeyboardStickyContext);
    const { height, progress } = useReanimatedKeyboardAnimation();
    const isEnabled = enabled && keyboardStickyEnabled;

    const stickyStyle = useAnimatedStyle(
      () => ({
        transform: [
          {
            translateY: isEnabled
              ? height.value + progress.value * TRAY_KEYBOARD_GAP
              : 0,
          },
        ],
      }),
      [isEnabled],
    );

    return (
      <Animated.View pointerEvents="box-none" style={[ABSOLUTE_FILL, stickyStyle]}>
        {children}
      </Animated.View>
    );
  },
);

TrayKeyboardStickyAnimatedRegion.displayName =
  "TrayKeyboardStickyAnimatedRegion";

export const TrayKeyboardStickyRegion = React.memo(
  ({
    capable,
    enabled,
    children,
  }: {
    capable: boolean;
    enabled: boolean;
    children: React.ReactNode;
  }) =>
    // no step moves with the keyboard, so keep the fill geometry without the keyboard clock
    capable ? (
      <TrayKeyboardStickyAnimatedRegion enabled={enabled}>
        {children}
      </TrayKeyboardStickyAnimatedRegion>
    ) : (
      <View pointerEvents="box-none" style={ABSOLUTE_FILL}>
        {children}
      </View>
    ),
);

TrayKeyboardStickyRegion.displayName = "TrayKeyboardStickyRegion";
