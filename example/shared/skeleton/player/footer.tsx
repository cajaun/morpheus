import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
} from "react-native-reanimated";
import { useSkeletonColors } from "../colors";
import {
  BUTTON_HEIGHT,
  KEYBOARD_HEIGHT,
  SCREEN_BUTTON_BOTTOM,
  SHEET_BUTTON_BOTTOM,
  SHEET_PADDING,
} from "../metrics";
import { between, type Track } from "./track";

const SPLIT_GAP = 10;

const PART = {
  borderRadius: BUTTON_HEIGHT / 2,
  bottom: 0,
  position: "absolute",
  top: 0,
} as const;

// the footer that stays while the steps change, it splits in two and rides the keyboard in full screen
export const Footer = ({
  track,
  position,
  expands,
}: {
  track: Track;
  position: SharedValue<number>;
  // a growing tray starts as its button, so its footer starts filling it
  expands: boolean;
}) => {
  const colors = useSkeletonColors();
  const style = useAnimatedStyle(() => {
    const at = (values: number[]) =>
      between(position.value, track.count, (index) => values[index]!);
    const inset = expands ? Math.max(0, 1 - Math.abs(position.value - 1)) : 1;
    const screen = at(track.screen);

    return {
      bottom:
        (SHEET_BUTTON_BOTTOM +
          (SCREEN_BUTTON_BOTTOM - SHEET_BUTTON_BOTTOM) * screen) *
          inset +
        KEYBOARD_HEIGHT * at(track.keyboard) * screen,
      left: SHEET_PADDING * inset,
      opacity: at(track.footer),
      right: SHEET_PADDING * inset,
    };
  });
  const split = useDerivedValue(() =>
    between(position.value, track.count, (index) => track.split[index]!),
  );
  const primaryStyle = useAnimatedStyle(() => ({
    left: `${split.value * 51}%`,
  }));
  const secondaryStyle = useAnimatedStyle(() => ({ opacity: split.value }));

  return (
    <Animated.View
      style={[{ height: BUTTON_HEIGHT, position: "absolute" }, style]}
    >
      <Animated.View
        style={[
          PART,
          {
            backgroundColor: colors.soft,
            left: 0,
            marginRight: SPLIT_GAP,
            right: "49%",
          },
          secondaryStyle,
        ]}
      />
      <Animated.View
        style={[
          PART,
          { backgroundColor: colors.accent, right: 0 },
          primaryStyle,
        ]}
      />
    </Animated.View>
  );
};
