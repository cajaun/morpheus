import { View } from "react-native";
import { SymbolView } from "expo-symbols";
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { useTrayTheme } from "@/features/how-it-works/theme";

const BOX_TIMING = {
  duration: 220,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

// the box grows with the size it stands for
export const BoxPicture = ({ scale }: { scale: number }) => {
  const theme = useTrayTheme();
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: withTiming(scale, BOX_TIMING) }],
  }));

  return (
    <View
      style={{ alignItems: "center", height: 124, justifyContent: "center" }}
    >
      <Animated.View style={style}>
        <SymbolView
          name="shippingbox.fill"
          tintColor={theme.text}
          size={118}
          style={{ height: 124, width: 140 }}
        />
      </Animated.View>
    </View>
  );
};
