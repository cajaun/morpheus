import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useSkeletonColors } from "../colors";
import {
  BUTTON_HEIGHT,
  HEADER_BUTTON,
  HEADER_TOP,
  KEYBOARD_HEIGHT,
  PHONE_HEIGHT,
  PHONE_WIDTH,
  SCREEN_BUTTON_BOTTOM,
  SHEET_BUTTON_BOTTOM,
  SHEET_MARGIN,
  SHEET_PADDING,
  TOUCH_SIZE,
  TRIGGER_BOTTOM,
} from "../metrics";
import {
  DRAG_DISTANCE,
  DRAG_FROM,
  DRAG_TO,
  dragAt,
  MOVE_AT,
  TOUCH_AT,
} from "./timing";
import type { Measured, Point, Track } from "./track";

const MIDDLE = PHONE_WIDTH / 2;
const TRIGGER = {
  x: MIDDLE,
  y: PHONE_HEIGHT - TRIGGER_BOTTOM - BUTTON_HEIGHT / 2,
};

// a point in a sheet's own space, or the button or the middle of a sheet that marks none
const inSheet = (
  height: number,
  bottom: number,
  left: number,
  tap: Point | null | undefined,
  button: number | null,
): Point => {
  "worklet";
  const top = PHONE_HEIGHT - bottom - height;

  if (tap) {
    return { x: left + tap.x, y: top + tap.y };
  }

  return {
    x: MIDDLE,
    y:
      button === null
        ? top + height / 2
        : PHONE_HEIGHT - bottom - button - BUTTON_HEIGHT / 2,
  };
};

// where the tap that ends a beat lands, the first beat opens the tray
const tapAt = (beat: number, track: Track, measured: Measured): Point => {
  "worklet";
  const index = beat - 1;

  if (index < 0) {
    return TRIGGER;
  }

  const over = track.over[index];

  if (over) {
    return inSheet(
      measured.overHeights[index] ?? 0,
      SHEET_MARGIN,
      SHEET_MARGIN,
      measured.overTaps[index],
      over === "footer" ? SHEET_BUTTON_BOTTOM : null,
    );
  }

  const screen = track.screen[index] === 1;
  const lift = track.keyboard[index] ? KEYBOARD_HEIGHT : 0;
  const margin = screen ? 0 : SHEET_MARGIN;
  const shown = track.shown[index]!;
  const height = measured.heights[shown] ?? 0;
  const held = shown !== index;

  if (track.tapsInfo[index]) {
    return {
      x: PHONE_WIDTH - margin - SHEET_PADDING - HEADER_BUTTON / 2,
      y:
        (screen ? 0 : PHONE_HEIGHT - margin - lift - height) +
        HEADER_TOP +
        HEADER_BUTTON / 2,
    };
  }

  const point = inSheet(
    height,
    margin + lift,
    margin,
    // the tap was spent on the step this one holds
    held ? null : measured.taps[shown],
    track.footer[index]
      ? screen
        ? SCREEN_BUTTON_BOTTOM
        : SHEET_BUTTON_BOTTOM
      : null,
  );

  // a split footer is tapped on its first button
  return track.split[index] ? { x: PHONE_WIDTH * 0.72, y: point.y } : point;
};

// the finger, it drags a list and then taps
export const Touch = ({
  track,
  clock,
  measured,
}: {
  track: Track;
  clock: SharedValue<number>;
  measured: SharedValue<Measured>;
}) => {
  const colors = useSkeletonColors();
  const style = useAnimatedStyle(() => {
    const beat = Math.min(track.count, Math.floor(clock.value));
    const time = clock.value - beat;

    if (track.scrolls[beat - 1] && time < TOUCH_AT) {
      return {
        opacity: interpolate(
          time,
          [DRAG_FROM - 0.06, DRAG_FROM, DRAG_TO - 0.08, DRAG_TO],
          [0, 1, 1, 0],
          Extrapolation.CLAMP,
        ),
        transform: [
          { translateX: MIDDLE - TOUCH_SIZE / 2 },
          {
            translateY:
              PHONE_HEIGHT * 0.66 -
              KEYBOARD_HEIGHT * 0.6 * track.keyboard[beat - 1]! -
              DRAG_DISTANCE * dragAt(clock.value, beat),
          },
          { scale: 1 },
        ],
      };
    }

    const { x, y } = tapAt(beat, track, measured.value);

    return {
      opacity: interpolate(
        time,
        [TOUCH_AT, TOUCH_AT + 0.1, MOVE_AT, MOVE_AT + 0.12],
        [0, 1, 1, 0],
        Extrapolation.CLAMP,
      ),
      transform: [
        { translateX: x - TOUCH_SIZE / 2 },
        { translateY: y - TOUCH_SIZE / 2 },
        {
          scale: interpolate(
            time,
            [TOUCH_AT, TOUCH_AT + 0.1, MOVE_AT - 0.06, MOVE_AT, MOVE_AT + 0.12],
            [1.3, 1, 1, 0.8, 1.2],
            Extrapolation.CLAMP,
          ),
        },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        {
          backgroundColor: colors.touch,
          borderColor: colors.ring,
          borderRadius: TOUCH_SIZE / 2,
          borderWidth: 2,
          boxShadow: "0 2px 9px rgba(0, 0, 0, 0.25)",
          height: TOUCH_SIZE,
          left: 0,
          position: "absolute",
          top: 0,
          width: TOUCH_SIZE,
        },
        style,
      ]}
    />
  );
};
