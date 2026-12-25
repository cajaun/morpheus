import { View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useSkeletonColors } from "../colors";
import { KEYBOARD_HEIGHT } from "../metrics";
import { between, type Track } from "./track";

const ROWS = [10, 9, 7] as const;

export const Keyboard = ({
  track,
  position,
}: {
  track: Track;
  position: SharedValue<number>;
}) => {
  const colors = useSkeletonColors();
  const style = useAnimatedStyle(() => ({
    transform: [
      {
        translateY:
          KEYBOARD_HEIGHT *
          (1 -
            between(
              position.value,
              track.count,
              (index) => track.keyboard[index]!,
            )),
      },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          backgroundColor: colors.keyboard,
          borderTopLeftRadius: 26,
          borderTopRightRadius: 26,
          bottom: 0,
          gap: 11,
          height: KEYBOARD_HEIGHT,
          left: 0,
          paddingTop: 16,
          position: "absolute",
          right: 0,
        },
        style,
      ]}
    >
      {ROWS.map((keys) => (
        <View
          key={keys}
          style={{ flexDirection: "row", gap: 6, justifyContent: "center" }}
        >
          {Array.from({ length: keys }, (_, key) => (
            <View
              key={key}
              style={{
                backgroundColor: colors.sheet,
                borderRadius: 8,
                height: 43,
                width: 32,
              }}
            />
          ))}
        </View>
      ))}
      <View style={{ flexDirection: "row", gap: 6, justifyContent: "center" }}>
        {[92, 184, 92].map((width, key) => (
          <View
            key={key}
            style={{
              backgroundColor: colors.sheet,
              borderRadius: 8,
              height: 43,
              width,
            }}
          />
        ))}
      </View>
    </Animated.View>
  );
};
