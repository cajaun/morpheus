import React from "react";
import { useGenericKeyboardHandler } from "react-native-keyboard-controller";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTrayBackgroundScale } from "../../runtime/tray-background-scale";
import { isTrayKeyboardBoundaryMotionEnabled } from "../animation/keyboard-boundary-motion";
import { useTrayAnimatedStyles } from "../animation/use-tray-animated-styles";
import { useTraySheetAnimatedStyles } from "../animation/use-tray-sheet-animated-styles";
import { useTrayBoundaryMotionState } from "../animation/use-tray-boundary-motion-state";
import {
  type TrayAnimatedStyles,
  type TrayBoundaryStyles,
  type TrayBoundaryMotionParams,
} from "./props";

// hands the keyboard's start to the waiting boundary, see useKeyboardBoundaryStart
const TrayKeyboardBoundaryStart = ({
  startWithKeyboard,
  commitProbe,
  commitProbeRef,
}: TrayBoundaryStyles["keyboardBoundary"]) => {
  useGenericKeyboardHandler(
    {
      onStart: (event) => {
        "worklet";

        startWithKeyboard(event.progress);
      },
    },
    [startWithKeyboard],
  );
  const probeStyle = useAnimatedStyle(() => ({ height: commitProbe.value }));

  return (
    <Animated.View
      ref={commitProbeRef}
      collapsable={false}
      pointerEvents="none"
      style={[PROBE_STYLE, probeStyle]}
    />
  );
};

const PROBE_STYLE = {
  position: "absolute",
  top: 0,
  left: 0,
  width: 0,
  opacity: 0,
} as const;

export const TrayBoundaryMotionController = ({
  params,
  animatedStyleParams,
  prepared,
  children,
}: {
  params: TrayBoundaryMotionParams;
  animatedStyleParams: Parameters<typeof useTrayAnimatedStyles>[0];
  prepared: boolean;
  children: (
    styles: TrayBoundaryStyles,
    animatedStyles: TrayAnimatedStyles,
  ) => React.ReactNode;
}) => {
  const { top: safeAreaTopInset, bottom: safeAreaBottomInset } =
    useSafeAreaInsets();
  const animatedStyles = useTrayAnimatedStyles(
    animatedStyleParams,
    safeAreaBottomInset,
  );
  const providerBackgroundScale = useTrayBackgroundScale();
  const fallbackBackgroundScale = useSharedValue(1);
  // a prepared hidden host keeps its baseline out of the visible tray's scale until activation
  const backgroundScale =
    !prepared && providerBackgroundScale
      ? providerBackgroundScale
      : fallbackBackgroundScale;
  const styles = useTrayBoundaryMotionState({
    ...params,
    safeAreaTopInset,
    backgroundScale,
  });

  return (
    <>
      {children(styles, animatedStyles)}
      {/* only a keyboard-capable tray has a gate */}
      {params.keyboardGate && isTrayKeyboardBoundaryMotionEnabled() ? (
        <TrayKeyboardBoundaryStart {...styles.keyboardBoundary} />
      ) : null}
    </>
  );
};

TrayBoundaryMotionController.displayName = "TrayBoundaryMotionController";

export const TraySheetAnimatedStyleController = ({
  params,
  children,
}: {
  params: Parameters<typeof useTrayAnimatedStyles>[0];
  children: (styles: TrayAnimatedStyles) => React.ReactNode;
}) => children(useTraySheetAnimatedStyles(params));

TraySheetAnimatedStyleController.displayName =
  "TraySheetAnimatedStyleController";

// fullscreen-capable, trigger-origin and active fullscreen trays keep this motion system mounted across step changes
export const TrayBoundaryMotionRegion = ({
  enabled,
  params,
  animatedStyleParams,
  prepared,
  children,
}: {
  enabled: boolean;
  params: TrayBoundaryMotionParams;
  animatedStyleParams: Parameters<typeof useTrayAnimatedStyles>[0];
  prepared: boolean;
  children: (
    boundaryStyles: TrayBoundaryStyles | null,
    animatedStyles: TrayAnimatedStyles,
  ) => React.ReactNode;
}) =>
  enabled ? (
    <TrayBoundaryMotionController
      params={params}
      animatedStyleParams={animatedStyleParams}
      prepared={prepared}
    >
      {children}
    </TrayBoundaryMotionController>
  ) : (
    <TraySheetAnimatedStyleController params={animatedStyleParams}>
      {(animatedStyles) => children(null, animatedStyles)}
    </TraySheetAnimatedStyleController>
  );

TrayBoundaryMotionRegion.displayName = "TrayBoundaryMotionRegion";
