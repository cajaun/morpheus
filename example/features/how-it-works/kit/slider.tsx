import { type AccessibilityActionEvent, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useTrayTheme } from "@/features/how-it-works/theme";

const THUMB = 30;

const TRACK = 6;

const HEIGHT = 48;

const TAP_TIMING = {
  duration: 180,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

const clamp = (value: number) => {
  "worklet";

  return Math.max(0, Math.min(1, value));
};

// the thumb follows the finger on the UI thread, React only hears about whole steps
export const Slider = ({
  label,
  minimum,
  maximum,
  value,
  onChange,
}: {
  label: string;
  minimum: number;
  maximum: number;
  value: number;
  onChange: (value: number) => void;
}) => {
  const theme = useTrayTheme();
  const range = maximum - minimum;
  const progress = useSharedValue((value - minimum) / range);
  const step = useSharedValue(value);
  const start = useSharedValue(0);
  const width = useSharedValue(0);

  const change = (next: number) => {
    void Haptics.selectionAsync();
    onChange(next);
  };

  const report = (at: number) => {
    "worklet";
    const next = Math.round(minimum + at * range);

    if (next !== step.value) {
      step.value = next;
      scheduleOnRN(change, next);
    }
  };

  const pan = Gesture.Pan()
    .onStart(() => {
      start.value = progress.value;
    })
    .onUpdate((event) => {
      const travel = Math.max(1, width.value - THUMB);
      const at = clamp(start.value + event.translationX / travel);

      progress.value = at;
      report(at);
    });
  const tap = Gesture.Tap().onEnd((event) => {
    const travel = Math.max(1, width.value - THUMB);
    const at = clamp((event.x - THUMB / 2) / travel);

    progress.value = withTiming(at, TAP_TIMING);
    report(at);
  });

  const nudge = (event: AccessibilityActionEvent) => {
    const by = event.nativeEvent.actionName === "increment" ? 1 : -1;
    const next = Math.max(minimum, Math.min(maximum, value + by));

    step.value = next;
    progress.value = (next - minimum) / range;
    onChange(next);
  };

  const fillStyle = useAnimatedStyle(() => ({
    width: THUMB / 2 + progress.value * Math.max(0, width.value - THUMB),
  }));
  const thumbStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: progress.value * Math.max(0, width.value - THUMB) },
    ],
  }));

  return (
    <GestureDetector gesture={Gesture.Exclusive(pan, tap)}>
      <View
        accessible
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        accessibilityLabel={label}
        accessibilityRole="adjustable"
        accessibilityValue={{ max: maximum, min: minimum, now: value }}
        onAccessibilityAction={nudge}
        onLayout={(event) => {
          width.value = event.nativeEvent.layout.width;
        }}
        style={{ flex: 1, height: HEIGHT, justifyContent: "center" }}
      >
        <View
          style={{
            backgroundColor: theme.line,
            borderRadius: TRACK / 2,
            height: TRACK,
            overflow: "hidden",
          }}
        >
          <Animated.View
            style={[
              { backgroundColor: theme.action, height: TRACK },
              fillStyle,
            ]}
          />
        </View>
        <Animated.View
          style={[
            {
              backgroundColor: "#FFFFFF",
              borderRadius: THUMB / 2,
              boxShadow: "0 1px 6px rgba(0, 0, 0, 0.25)",
              height: THUMB,
              left: 0,
              position: "absolute",
              top: (HEIGHT - THUMB) / 2,
              width: THUMB,
            },
            thumbStyle,
          ]}
        />
      </View>
    </GestureDetector>
  );
};
