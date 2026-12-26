import { memo, useMemo } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
} from "react-native-reanimated";
import { useSkeletonColors } from "../colors";
import {
  BUTTON_HEIGHT,
  KEYBOARD_HEIGHT,
  PHONE_HEIGHT,
  PHONE_RADIUS,
  PHONE_WIDTH,
  RING,
  SHEET_MARGIN,
  SHEET_RADIUS,
  TRIGGER_BOTTOM,
  TRIGGER_INSET,
} from "../metrics";
import type { SkeletonStep } from "../types";
import { Footer } from "./footer";
import { openingSheet } from "./growing-sheet";
import { HoldWhileTrayIsUp } from "./hold-while-tray-is-up";
import { Keyboard } from "./keyboard";
import { Phone } from "./phone";
import { StepLayer } from "./step-layer";
import { positionAt } from "./timing";
import { Touch } from "./touch";
import { between, createTrack } from "./track";
import { TrayOver } from "./tray-over";
import { useMeasured } from "./use-measured";
import type { SkeletonLoop } from "./use-skeleton-loop";

const DRAWN_WIDTH = 176;
const TRIGGER = {
  bottom: TRIGGER_BOTTOM,
  height: BUTTON_HEIGHT,
  inset: TRIGGER_INSET,
};

export const TraySkeleton = memo(function TraySkeleton({
  steps,
  loop,
  expands = false,
  maxHeight,
}: {
  steps: readonly SkeletonStep[];
  loop: SkeletonLoop;
  expands?: boolean;
  maxHeight: number;
}) {
  const colors = useSkeletonColors();
  const { clock, hold, play } = loop;
  const position = useDerivedValue(() => positionAt(clock.value));
  const track = useMemo(() => createTrack(steps), [steps]);
  const { measured, onHeight, onOverHeight, onOverTap, onTap } = useMeasured(
    steps.length,
  );
  const { count } = track;

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, position.value, count + 1 - position.value),
  }));
  const sheetStyle = useAnimatedStyle(() => {
    const at = (values: number[]) =>
      between(position.value, count, (index) => values[index]!);
    const height = between(position.value, count, (index) =>
      track.screen[index]
        ? PHONE_HEIGHT
        : (measured.value.heights[track.shown[index]!] ?? 0),
    );

    if (expands) {
      return openingSheet(
        Math.max(0, 1 - Math.abs(position.value - 1)),
        height,
        TRIGGER,
      );
    }

    const screen = at(track.screen);
    const margin = SHEET_MARGIN * (1 - screen);
    const away = Math.max(0, 1 - position.value, position.value - count);

    return {
      borderRadius: interpolate(screen, [0, 1], [SHEET_RADIUS, PHONE_RADIUS]),
      bottom: margin + KEYBOARD_HEIGHT * at(track.keyboard) * (1 - screen),
      height,
      left: margin,
      opacity: 1,
      right: margin,
      transform: [{ translateY: away * (height + margin) }],
    };
  });

  return (
    <Phone
      highlightsTrigger={expands}
      scale={Math.min(
        DRAWN_WIDTH / PHONE_WIDTH,
        maxHeight / (PHONE_HEIGHT + RING * 2),
      )}
    >
      <HoldWhileTrayIsUp play={play} hold={hold} />
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: colors.backdrop },
          backdropStyle,
        ]}
      />
      <Animated.View
        style={[
          {
            backgroundColor: colors.sheet,
            borderCurve: "continuous",
            overflow: "hidden",
            position: "absolute",
          },
          sheetStyle,
        ]}
      >
        {steps.map((step, index) =>
          step.holds ? null : (
            <StepLayer
              key={index}
              step={step}
              index={index}
              last={track.shown.lastIndexOf(index) + 1}
              count={count}
              clock={clock}
              position={position}
              onHeight={onHeight}
              onTap={onTap}
            />
          ),
        )}
        <Footer track={track} position={position} expands={expands} />
      </Animated.View>
      {steps.map((step, index) =>
        step.over ? (
          <TrayOver
            key={index}
            over={step.over}
            index={index}
            clock={clock}
            position={position}
            measured={measured}
            onHeight={onOverHeight}
            onTap={onOverTap}
          />
        ) : null,
      )}
      <Keyboard track={track} position={position} />
      <Touch track={track} clock={clock} measured={measured} />
    </Phone>
  );
});
