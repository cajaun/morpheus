import React, { useRef } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  Easing,
  runOnUI,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  FOOTER_CROSSFADE_DURATION,
  FOOTER_CROSSFADE_EASING_POINTS,
  MORPH_LAYOUT_DURATION,
} from "../constants";
import {
  resolveTrayTransitionFullScreenChanged,
  resolveTrayTransitionGeneration,
  shouldWaitForTrayLayoutStart,
  useTrayTransitionStart,
  withTrayTransitionStart,
} from "../transition-start";
import { useProfiledTrayLayoutEffect } from "../../telemetry/tray-layout-effect-profiler";

const FADE_IN_EASING = Easing.bezier(...FOOTER_CROSSFADE_EASING_POINTS);

// a covered footer stays solid until the next one is nearly opaque, fading both at once would let the sheet show through the button
export const coveredFooterEasing = (time: number) => {
  "worklet";

  const start = 0.55;

  return time <= start ? 0 : (time - start) / (1 - start);
};

// one step's footer in the shared footer place, fading in over the last one on the sheet's clock
export const TrayFooterCrossfadeLayer = ({
  covered,
  fadesIn,
  children,
}: {
  covered: boolean;
  fadesIn: boolean;
  children: React.ReactNode;
}) => {
  const transitionStart = useTrayTransitionStart();
  const transitionStartRef = useRef(transitionStart);
  transitionStartRef.current = transitionStart;
  const mountedFadingRef = useRef(fadesIn);
  const opacity = useSharedValue(fadesIn ? 0 : 1);
  const opacityStyle = useAnimatedStyle(
    () => ({ opacity: opacity.value }),
    [opacity],
  );

  useProfiledTrayLayoutEffect("core/step-footer/crossfade-layer#1", () => {
    if (!covered && !mountedFadingRef.current) {
      return;
    }

    const start = transitionStartRef.current;

    runOnUI(() => {
      "worklet";

      const animation = covered
        ? withTiming(0, {
            duration: MORPH_LAYOUT_DURATION,
            easing: coveredFooterEasing,
          })
        : withTiming(1, {
            duration: FOOTER_CROSSFADE_DURATION,
            easing: FADE_IN_EASING,
          });
      const generation = resolveTrayTransitionGeneration(start);

      opacity.value =
        start === null || generation <= 0
          ? animation
          : withTrayTransitionStart(
              animation,
              start.startedGeneration,
              start.startedAt,
              start.layoutStartedGeneration,
              start.completedGeneration,
              generation,
              "outgoing",
              undefined,
              resolveTrayTransitionFullScreenChanged(start),
              shouldWaitForTrayLayoutStart(start, generation),
            );
    })();
    // runs when the footer mounts and again when the next one covers it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [covered]);

  return (
    <Animated.View
      collapsable={false}
      pointerEvents={covered ? "none" : "box-none"}
      style={[covered ? styles.covered : undefined, opacityStyle]}
    >
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  // held at the bottom edge while the new footer sets the height
  covered: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
});
