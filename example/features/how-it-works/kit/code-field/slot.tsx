import { useCallback, useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useTrayTheme } from "@/features/how-it-works/theme";
import {
  BORDER,
  DIGIT_STYLE,
  FADE,
  PLACEHOLDER_OUT,
  RISE,
  SLOT_HEIGHT,
  SLOT_RADIUS,
  SPRING,
} from "./metrics";

// one box, its digit rises in over a grey zero and drops out when it is cleared
export const Slot = ({
  digit,
  onArrived,
}: {
  digit: string;
  onArrived?: () => void;
}) => {
  const theme = useTrayTheme();
  const filled = digit !== "";
  // the digit stays on its way out, after the text itself is gone
  const [shown, setShown] = useState(digit);
  const offset = useSharedValue(filled ? 0 : SLOT_HEIGHT);
  const opacity = useSharedValue(filled ? 1 : 0);
  const placeholder = useSharedValue(filled ? 0 : 1);
  const wasFilledRef = useRef(filled);
  const onArrivedRef = useRef(onArrived);
  onArrivedRef.current = onArrived;
  const arrive = useCallback(() => onArrivedRef.current?.(), []);

  if (filled && digit !== shown) {
    setShown(digit);
  }

  useEffect(() => {
    if (wasFilledRef.current === filled) {
      return;
    }

    wasFilledRef.current = filled;

    if (filled) {
      offset.value = RISE;
      offset.value = withSpring(0, SPRING, (finished) => {
        if (finished) {
          scheduleOnRN(arrive);
        }
      });
      opacity.value = 0;
      opacity.value = withTiming(1, FADE);
      placeholder.value = withTiming(0, PLACEHOLDER_OUT);
    } else {
      offset.value = withSpring(SLOT_HEIGHT, SPRING);
      placeholder.value = withTiming(1, FADE);
    }
  }, [arrive, filled, offset, opacity, placeholder]);

  const digitStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: offset.value }],
  }));
  const placeholderStyle = useAnimatedStyle(() => ({
    opacity: placeholder.value,
  }));

  return (
    <View
      style={{
        alignItems: "center",
        borderColor: theme.surface,
        borderCurve: "continuous",
        borderRadius: SLOT_RADIUS,
        borderWidth: BORDER,
        flex: 1,
        height: SLOT_HEIGHT,
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <Animated.View style={placeholderStyle}>
        <Text
          className="font-bold"
          style={[DIGIT_STYLE, { color: theme.placeholder }]}
        >
          0
        </Text>
      </Animated.View>
      <Animated.View style={[{ position: "absolute" }, digitStyle]}>
        <Text
          className="font-bold"
          style={[DIGIT_STYLE, { color: theme.text }]}
        >
          {shown}
        </Text>
      </Animated.View>
    </View>
  );
};
