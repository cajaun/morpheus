import React, { useMemo } from "react";
import {
  Animated as RNAnimated,
  type StyleProp,
  View,
  type ViewStyle,
} from "react-native";
import { useKeyboardAnimation } from "react-native-keyboard-controller";
import { ABSOLUTE_FILL, TRAY_KEYBOARD_GAP } from "../constants";
import {
  TrayFullScreenKeyboardContext,
  TrayKeyboardStickyContext,
} from "./contexts";
import { TrayKeyboardFitRegion } from "./keyboard-fit";

// moves its children up by the keyboard's height while enabled, the native-driven value is written inside the keyboard's own animation, so iOS runs both on one curve, a Reanimated value reaches the view through a commit that can land a frame late
export const TrayKeyboardOffsetView = ({
  enabled,
  style,
  children,
}: {
  enabled: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) => {
  const { height, progress } = useKeyboardAnimation();

  // KeyboardStickyView rebuilds this interpolation per render, so keep one native graph while the source is stable
  const keyboardOffset = useMemo(
    () =>
      progress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, TRAY_KEYBOARD_GAP],
      }),
    [progress],
  );
  const offsetStyle = useMemo(() => {
    const disabledOffset = RNAnimated.add(RNAnimated.multiply(height, 0), 0);
    const enabledOffset = RNAnimated.add(height, keyboardOffset);

    return {
      transform: [{ translateY: enabled ? enabledOffset : disabledOffset }],
    };
  }, [enabled, height, keyboardOffset]);
  const styles = useMemo(() => [offsetStyle, style], [offsetStyle, style]);

  return (
    <RNAnimated.View pointerEvents="box-none" style={styles}>
      {children}
    </RNAnimated.View>
  );
};

TrayKeyboardOffsetView.displayName = "TrayKeyboardOffsetView";

export const TrayKeyboardStickyAnimatedRegion = React.memo(
  ({ enabled, children }: { enabled: boolean; children: React.ReactNode }) => {
    const keyboardStickyEnabled = React.useContext(TrayKeyboardStickyContext);

    return (
      <TrayKeyboardOffsetView
        enabled={enabled && keyboardStickyEnabled}
        style={ABSOLUTE_FILL}
      >
        <TrayKeyboardFitRegion enabled={enabled && keyboardStickyEnabled}>
          {children}
        </TrayKeyboardFitRegion>
      </TrayKeyboardOffsetView>
    );
  },
);

TrayKeyboardStickyAnimatedRegion.displayName =
  "TrayKeyboardStickyAnimatedRegion";

// moves the whole sheet, a fullscreen shell never moves with the keyboard, see TrayFooterKeyboardRegion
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

const FOOTER_REGION_STYLE = ABSOLUTE_FILL;
// above the sheet, whose sibling this region is
const RAISED_FOOTER_REGION_STYLE = { ...ABSOLUTE_FILL, zIndex: 1 } as const;

// moves the tray's footer above the keyboard on a fullscreen step while the shell stays put, on a sheet step the sheet's region already carries the footer and this one rests at zero, it only transforms, so the shell and content never lay out for the keyboard
export const TrayFooterKeyboardRegion = ({
  raised = false,
  children,
}: {
  raised?: boolean;
  children: React.ReactNode;
}) => {
  const follows = React.useContext(TrayFullScreenKeyboardContext);

  // null outside a keyboard-capable tray, which remounts the shell when it changes
  if (follows === null) {
    return <>{children}</>;
  }

  return (
    <TrayKeyboardOffsetView
      enabled={follows}
      style={raised ? RAISED_FOOTER_REGION_STYLE : FOOTER_REGION_STYLE}
    >
      {children}
    </TrayKeyboardOffsetView>
  );
};

TrayFooterKeyboardRegion.displayName = "TrayFooterKeyboardRegion";
