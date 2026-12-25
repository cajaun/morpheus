import { type StyleProp, StyleSheet, type ViewStyle } from "react-native";
import { SymbolView } from "expo-symbols";
import Animated, {
  Easing,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { useTrayTheme } from "@/features/how-it-works/theme";

// a selected row's background fades in while its tick slides in from the right, letting go runs it backwards
const SELECT_TIMING = {
  duration: 180,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

const TICK_TRAVEL = 21;

export const SelectBackground = ({
  selected,
  style,
}: {
  selected: boolean;
  style?: StyleProp<ViewStyle>;
}) => {
  const theme = useTrayTheme();
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(selected ? 1 : 0, SELECT_TIMING),
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: theme.surface, borderRadius: 22 },
        style,
        animatedStyle,
      ]}
    />
  );
};

export const SelectTick = ({ selected }: { selected: boolean }) => {
  const theme = useTrayTheme();
  const animatedStyle = useAnimatedStyle(() => ({
    opacity: withTiming(selected ? 1 : 0, SELECT_TIMING),
    transform: [
      { translateX: withTiming(selected ? 0 : TICK_TRAVEL, SELECT_TIMING) },
    ],
  }));

  return (
    <Animated.View
      style={[
        {
          alignItems: "center",
          backgroundColor: theme.action,
          borderRadius: 12,
          height: 24,
          justifyContent: "center",
          width: 24,
        },
        animatedStyle,
      ]}
    >
      <SymbolView
        name="checkmark"
        tintColor={theme.onAction}
        size={12}
        weight="heavy"
      />
    </Animated.View>
  );
};
