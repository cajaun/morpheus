import { StyleSheet } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
} from "react-native-reanimated";
import { useSkeletonColors } from "../colors";
import {
  BUTTON_HEIGHT,
  SCREEN_BUTTON_BOTTOM,
  SHEET_BUTTON_BOTTOM,
  SHEET_PADDING,
} from "../metrics";
import type { SkeletonStep } from "../types";
import { openingSheet } from "./growing-sheet";
import { StepFrame } from "./step-frame";
import type { Measured, Point } from "./track";

const FOOTER_BUTTON = {
  bottom: SCREEN_BUTTON_BOTTOM,
  height: BUTTON_HEIGHT,
  inset: SHEET_PADDING,
};

// a tray over another one, it slides up like any tray or grows out of the footer under it
export const TrayOver = ({
  over,
  index,
  clock,
  position,
  measured,
  onHeight,
  onTap,
}: {
  over: NonNullable<SkeletonStep["over"]>;
  // the step it is open at
  index: number;
  clock: SharedValue<number>;
  position: SharedValue<number>;
  measured: SharedValue<Measured>;
  onHeight: (index: number, height: number) => void;
  onTap: (index: number, point: Point) => void;
}) => {
  const colors = useSkeletonColors();
  const expands = over.open === "expand";
  const openness = useDerivedValue(() =>
    Math.max(0, 1 - Math.abs(position.value - index - 1)),
  );
  const backdropStyle = useAnimatedStyle(() => ({ opacity: openness.value }));
  const sheetStyle = useAnimatedStyle(() =>
    openingSheet(
      openness.value,
      measured.value.overHeights[index] ?? 0,
      expands ? FOOTER_BUTTON : null,
    ),
  );
  const contentStyle = useAnimatedStyle(() => ({
    opacity: expands ? openness.value : 1,
  }));
  const buttonStyle = useAnimatedStyle(() => {
    const inset = expands ? openness.value : 1;

    return {
      bottom: SHEET_BUTTON_BOTTOM * inset,
      left: SHEET_PADDING * inset,
      right: SHEET_PADDING * inset,
    };
  });

  return (
    <>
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
        <Animated.View
          style={[{ left: 0, position: "absolute", top: 0 }, contentStyle]}
        >
          <StepFrame
            frame={over}
            clock={clock}
            number={index + 1}
            onHeight={(height) => onHeight(index, height)}
            onTap={(point) => onTap(index, point)}
          />
        </Animated.View>
        {over.footer ? (
          <Animated.View
            style={[
              {
                backgroundColor: colors.accent,
                borderRadius: BUTTON_HEIGHT / 2,
                height: BUTTON_HEIGHT,
                position: "absolute",
              },
              buttonStyle,
            ]}
          />
        ) : null}
      </Animated.View>
    </>
  );
};
