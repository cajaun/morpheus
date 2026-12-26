import React, { useMemo } from "react";
import {
  Animated as RNAnimated,
  type StyleProp,
  View,
  type ViewStyle,
} from "react-native";
import { ABSOLUTE_FILL, TRAY_KEYBOARD_GAP } from "../constants";
import {
  TrayFullScreenKeyboardContext,
  TrayKeyboardBoundaryContext,
  TrayKeyboardStickyContext,
} from "./contexts";
import { TrayKeyboardFitRegion } from "./keyboard-fit";
import {
  TRAY_LIFTS_FOOTER,
  TRAY_LIFTS_NOTHING,
  TRAY_LIFTS_SHEET,
  TrayKeyboardLiftSwitchContext,
  useTrayKeyboardLiftSwitch,
} from "./keyboard-lift-switch";
import {
  TrayKeyboardMotionProvider,
  useTrayKeyboardMotion,
} from "./keyboard-motion";

// the native value moves inside the keyboard's animation while a reanimated one can land a frame late
export const TrayKeyboardOffsetView = ({
  enabled,
  weight,
  style,
  children,
}: {
  enabled: boolean;
  // switches a native value instead of the view
  weight?: RNAnimated.AnimatedNode;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}) => {
  const { height, progress } = useTrayKeyboardMotion();

  // keep one native graph while the source is stable
  const keyboardOffset = useMemo(
    () =>
      progress.interpolate({
        inputRange: [0, 1],
        outputRange: [0, TRAY_KEYBOARD_GAP],
      }),
    [progress],
  );
  // a view given new nodes stands still until they reach native
  const moves = weight ? true : enabled;
  const offsetStyle = useMemo(() => {
    if (weight) {
      return {
        transform: [
          {
            translateY: RNAnimated.multiply(
              RNAnimated.add(height, keyboardOffset),
              weight as RNAnimated.AnimatedInterpolation<number>,
            ),
          },
        ],
      };
    }

    const disabledOffset = RNAnimated.add(RNAnimated.multiply(height, 0), 0);
    const enabledOffset = RNAnimated.add(height, keyboardOffset);

    return {
      transform: [{ translateY: moves ? enabledOffset : disabledOffset }],
    };
  }, [height, keyboardOffset, moves, weight]);
  const styles = useMemo(() => [offsetStyle, style], [offsetStyle, style]);

  return (
    <RNAnimated.View pointerEvents="box-none" style={styles}>
      {children}
    </RNAnimated.View>
  );
};

TrayKeyboardOffsetView.displayName = "TrayKeyboardOffsetView";

export const TrayKeyboardStickyAnimatedRegion = React.memo(
  ({
    enabled,
    closeHoldId,
    visible,
    children,
  }: {
    enabled: boolean;
    closeHoldId?: string;
    visible?: boolean;
    children: React.ReactNode;
  }) => {
    const keyboardStickyEnabled = React.useContext(TrayKeyboardStickyContext);
    const { carries } = React.useContext(TrayKeyboardBoundaryContext);
    const footerFollows =
      React.useContext(TrayFullScreenKeyboardContext) === true;
    const follows = (enabled || carries) && keyboardStickyEnabled;
    const mode = follows
      ? TRAY_LIFTS_SHEET
      : footerFollows
        ? TRAY_LIFTS_FOOTER
        : TRAY_LIFTS_NOTHING;
    const liftSwitch = useTrayKeyboardLiftSwitch(mode);

    return (
      <TrayKeyboardMotionProvider>
        <TrayKeyboardLiftSwitchContext.Provider value={liftSwitch}>
          <TrayKeyboardOffsetView
            enabled={follows}
            weight={liftSwitch.sheet}
            style={ABSOLUTE_FILL}
          >
            <TrayKeyboardFitRegion
              enabled={follows}
              liftMode={mode}
              closeHoldId={closeHoldId}
              visible={visible}
            >
              {children}
            </TrayKeyboardFitRegion>
          </TrayKeyboardOffsetView>
        </TrayKeyboardLiftSwitchContext.Provider>
      </TrayKeyboardMotionProvider>
    );
  },
);

TrayKeyboardStickyAnimatedRegion.displayName =
  "TrayKeyboardStickyAnimatedRegion";

// a fullscreen shell moves only on its way to or from a sheet that does
export const TrayKeyboardStickyRegion = React.memo(
  ({
    capable,
    enabled,
    closeHoldId,
    visible,
    children,
  }: {
    capable: boolean;
    enabled: boolean;
    // the tray's id while it can close held on the keyboard
    closeHoldId?: string;
    visible?: boolean;
    children: React.ReactNode;
  }) =>
    // no step moves with the keyboard so keep the fill geometry without the keyboard clock
    capable ? (
      <TrayKeyboardStickyAnimatedRegion
        enabled={enabled}
        closeHoldId={closeHoldId}
        visible={visible}
      >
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
// the region is the sheet's sibling and sits above it
const RAISED_FOOTER_REGION_STYLE = { ...ABSOLUTE_FILL, zIndex: 1 } as const;

// rests at zero on a sheet step because the sheet's region already carries the footer
export const TrayFooterKeyboardRegion = ({
  raised = false,
  children,
}: {
  raised?: boolean;
  children: React.ReactNode;
}) => {
  const follows = React.useContext(TrayFullScreenKeyboardContext);
  const liftSwitch = React.useContext(TrayKeyboardLiftSwitchContext);

  // a keyboard-capable tray remounts the shell when this changes
  if (follows === null) {
    return <>{children}</>;
  }

  return (
    <TrayKeyboardOffsetView
      enabled={follows}
      weight={liftSwitch?.footer}
      style={raised ? RAISED_FOOTER_REGION_STYLE : FOOTER_REGION_STYLE}
    >
      {children}
    </TrayKeyboardOffsetView>
  );
};

TrayFooterKeyboardRegion.displayName = "TrayFooterKeyboardRegion";
