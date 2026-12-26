import type { ReactNode } from "react";
import { View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
} from "react-native-reanimated";
import { useSkeletonColors } from "../colors";
import { KEYBOARD_HEIGHT } from "../metrics";
import { awayAt, between, type Track } from "./track";

const LETTER_ROWS = [
  Array.from({ length: 10 }, () => 32),
  Array.from({ length: 9 }, () => 32),
  Array.from({ length: 7 }, () => 32),
  [92, 184, 92],
];
const NUMBER_ROWS = [3, 3, 3, 1].map((keys) =>
  Array.from({ length: keys }, () => 122),
);
const CORNER_KEY = {
  borderRadius: 12,
  bottom: 26,
  height: 24,
  position: "absolute",
  width: 24,
} as const;

const Keys = ({
  rows,
  height,
  gap,
  top,
  children,
}: {
  rows: readonly (readonly number[])[];
  height: number;
  gap: number;
  top: number;
  children?: ReactNode;
}) => {
  const colors = useSkeletonColors();

  return (
    <View style={{ flex: 1, gap, paddingTop: top }}>
      {rows.map((keys, row) => (
        <View
          key={row}
          style={{ flexDirection: "row", gap: 6, justifyContent: "center" }}
        >
          {keys.map((width, key) => (
            <View
              key={key}
              style={{
                backgroundColor: colors.sheet,
                borderRadius: 8,
                height,
                width,
              }}
            />
          ))}
        </View>
      ))}
      {children}
    </View>
  );
};

const LAYER = {
  bottom: 0,
  left: 0,
  position: "absolute",
  right: 0,
  top: 0,
} as const;

export const Keyboard = ({
  track,
  position,
}: {
  track: Track;
  position: SharedValue<number>;
}) => {
  const colors = useSkeletonColors();
  const style = useAnimatedStyle(() => {
    const raised =
      between(position.value, track.count, (index) => track.keyboard[index]!) *
      (1 - awayAt(position.value, track.count));

    return {
      transform: [{ translateY: KEYBOARD_HEIGHT * (1 - raised) }],
    };
  });
  const showsNumbers = useDerivedValue(() => {
    const stop = Math.floor(position.value);
    const step = (at: number) => Math.max(0, Math.min(track.count - 1, at - 1));
    const from = step(stop);
    const to = position.value > stop ? step(stop + 1) : from;

    return track.numbers[track.keyboard[to] ? to : from] === true;
  });
  const lettersStyle = useAnimatedStyle(() => ({
    opacity: showsNumbers.value ? 0 : 1,
  }));
  const numbersStyle = useAnimatedStyle(() => ({
    opacity: showsNumbers.value ? 1 : 0,
  }));

  return (
    <Animated.View
      style={[
        {
          backgroundColor: colors.keyboard,
          borderTopLeftRadius: 26,
          borderTopRightRadius: 26,
          bottom: 0,
          height: KEYBOARD_HEIGHT,
          left: 0,
          position: "absolute",
          right: 0,
        },
        style,
      ]}
    >
      <Animated.View style={[LAYER, lettersStyle]}>
        <Keys rows={LETTER_ROWS} height={43} gap={11} top={16}>
          <View
            style={[CORNER_KEY, { backgroundColor: colors.strong, left: 29 }]}
          />
          <View
            style={[CORNER_KEY, { backgroundColor: colors.strong, right: 29 }]}
          />
        </Keys>
      </Animated.View>
      <Animated.View style={[LAYER, numbersStyle]}>
        <Keys rows={NUMBER_ROWS} height={48} gap={6} top={23} />
      </Animated.View>
    </Animated.View>
  );
};
