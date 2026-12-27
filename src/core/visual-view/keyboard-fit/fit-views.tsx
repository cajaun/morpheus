import React, { forwardRef, useContext, useMemo } from "react";
import {
  Animated as RNAnimated,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  type SharedValue,
} from "react-native-reanimated";
import { resolveTrayKeyboardRoomBack } from "../../animation/tray-keyboard-room";
import type { TrayKeyboardLayoutHold } from "../../transition/keyboard-gate";
import { TrayShellTransitionContext } from "../contexts";
import { TrayKeyboardLiftSwitchContext } from "../keyboard-lift-switch";
import { TrayKeyboardRoomSwitchContext } from "../keyboard-room-switch";
import { TrayKeyboardStepHoldContext } from "../keyboard-step-hold";
import {
  TrayKeyboardKeptLiftContext,
  TrayKeyboardHeldBackContext,
  TrayKeyboardStepOffsetContext,
  TrayKeyboardContentOffsetContext,
} from "./contexts";
import { resolveKeptLift } from "./boundary-values";
import { styles, translate } from "./styles";

// reaches past the clip so no sliver of the list shows between the two
const BACKING_LIFT = 0.995;

const TrayKeyboardStepCompensation = ({
  value,
  hold,
  sign,
  children,
}: {
  value: SharedValue<number> | undefined;
  hold: TrayKeyboardLayoutHold | undefined;
  sign: 1 | -1;
  children: React.ReactNode;
}) => {
  const lift = useContext(TrayKeyboardKeptLiftContext);
  const clock = useContext(TrayShellTransitionContext)?.trayTransitionStart;
  const style = useAnimatedStyle(
    () => ({
      transform: [
        {
          translateY: value
            ? sign *
              (value.value -
                resolveKeptLift(lift, clock, hold) +
                (hold?.keptBase?.value ?? 0) -
                resolveTrayKeyboardRoomBack(hold?.room, clock))
            : 0,
        },
      ],
    }),
    [clock, hold, lift, sign, value],
  );

  return value === undefined ? (
    <>{children}</>
  ) : (
    <Animated.View
      collapsable={false}
      pointerEvents="box-none"
      style={[styles.fill, style]}
    >
      {children}
    </Animated.View>
  );
};

// every offset native applies to the sheet around the keyboard
const useSheetOffsets = () => ({
  heldBack: useContext(TrayKeyboardHeldBackContext),
  stepOffset: useContext(TrayKeyboardStepOffsetContext),
  // rendering again on landing tells react the offset so measuring inside stays right
  stepHold: useContext(TrayKeyboardStepHoldContext),
  keptOffset: useContext(TrayKeyboardLiftSwitchContext)?.kept as
    RNAnimated.AnimatedInterpolation<number> | undefined,
  roomBack: useContext(TrayKeyboardRoomSwitchContext)?.back as
    RNAnimated.AnimatedInterpolation<number> | undefined,
});

// holds the sheet back from the lift by what does not fit
export const TrayKeyboardFitSheet = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { heldBack, stepOffset, stepHold, keptOffset, roomBack } =
    useSheetOffsets();
  const offset = useMemo(
    () =>
      heldBack && stepOffset
        ? RNAnimated.add(
            RNAnimated.add(heldBack, stepOffset),
            RNAnimated.add(keptOffset ?? 0, roomBack ?? 0),
          )
        : heldBack,
    [heldBack, keptOffset, roomBack, stepOffset],
  );

  return offset === null ? (
    <>{children}</>
  ) : (
    <RNAnimated.View
      pointerEvents="box-none"
      style={[styles.fill, translate(offset)]}
    >
      <TrayKeyboardStepCompensation
        value={stepHold?.compensation}
        hold={stepHold?.layout}
        sign={1}
      >
        {children}
      </TrayKeyboardStepCompensation>
    </RNAnimated.View>
  );
};

// the footer's backing is drawn inside the held-back sheet so it takes the lift back
export const TrayKeyboardFitFooterBacking = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { heldBack, stepOffset, stepHold, keptOffset, roomBack } =
    useSheetOffsets();
  const lifted = useMemo(() => {
    if (!heldBack) {
      return null;
    }

    const lift = RNAnimated.multiply(heldBack, -BACKING_LIFT);

    return stepOffset
      ? RNAnimated.add(
          lift,
          RNAnimated.multiply(
            RNAnimated.add(
              stepOffset,
              RNAnimated.add(keptOffset ?? 0, roomBack ?? 0),
            ),
            -1,
          ),
        )
      : lift;
  }, [heldBack, keptOffset, roomBack, stepOffset]);

  return lifted === null ? (
    <>{children}</>
  ) : (
    <RNAnimated.View
      pointerEvents="none"
      style={[styles.fill, translate(lifted)]}
    >
      <TrayKeyboardStepCompensation
        value={stepHold?.compensation}
        hold={stepHold?.layout}
        sign={-1}
      >
        {children}
      </TrayKeyboardStepCompensation>
    </RNAnimated.View>
  );
};

// renders again as a boundary lands so measuring inside it stays right
export const TrayKeyboardFitContent = forwardRef<
  React.ComponentRef<typeof View>,
  ViewProps
>(({ style, ...props }, ref) => {
  const contentOffset = useContext(TrayKeyboardContentOffsetContext);
  useContext(TrayKeyboardStepHoldContext);
  const offsetStyle = useMemo(
    () => (contentOffset ? [style, translate(contentOffset)] : style),
    [contentOffset, style],
  );

  return contentOffset === null ? (
    <View ref={ref} style={style} {...props} />
  ) : (
    <RNAnimated.View ref={ref} style={offsetStyle as ViewStyle} {...props} />
  );
});

TrayKeyboardFitContent.displayName = "TrayKeyboardFitContent";
