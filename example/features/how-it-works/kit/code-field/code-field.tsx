import { useEffect } from "react";
import { type LayoutChangeEvent, View } from "react-native";
import { Tray } from "react-native-morpheus";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useTrayTheme } from "@/features/how-it-works/theme";
import {
  BORDER,
  CODE_LENGTH,
  GAP,
  GROUP,
  GROUP_GAP,
  SHAKE,
  SHAKE_SWING,
  SLOT_HEIGHT,
  SLOT_RADIUS,
  slotWidth,
  SPRING,
} from "./metrics";
import { Slot } from "./slot";

// six boxes with one outline that slides to the next empty one, a clear field on top holds the text
export const CodeField = ({
  value,
  onChange,
  onFilled,
  rejected,
  rejections,
}: {
  value: string;
  onChange: (value: string) => void;
  // the last digit has landed
  onFilled: () => void;
  // colors the outline until the next digit
  rejected: boolean;
  // goes up each time a code is turned down, the row shakes
  rejections: number;
}) => {
  const theme = useTrayTheme();
  const width = useSharedValue(0);
  const target = Math.min(value.length, CODE_LENGTH - 1);
  const position = useSharedValue(target);
  const shake = useSharedValue(0);

  useEffect(() => {
    position.value = withSpring(target, SPRING);
  }, [position, target]);

  useEffect(() => {
    if (rejections > 0) {
      shake.value = withSequence(
        ...SHAKE.map((to) => withTiming(to, SHAKE_SWING)),
      );
    }
  }, [rejections, shake]);

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));
  const outlineStyle = useAnimatedStyle(() => {
    const slot = slotWidth(width.value);
    const pitch = slot + GAP;
    const jump = GROUP_GAP - GAP;

    return {
      opacity: width.value > 0 ? 1 : 0,
      transform: [
        {
          translateX: interpolate(
            position.value,
            [0, GROUP - 1, GROUP, CODE_LENGTH - 1],
            [
              0,
              pitch * (GROUP - 1),
              pitch * GROUP + jump,
              pitch * (CODE_LENGTH - 1) + jump,
            ],
          ),
        },
      ],
      width: Math.max(0, slot),
    };
  });

  const group = (from: number) => (
    <View style={{ flex: 1, flexDirection: "row", gap: GAP }}>
      {Array.from({ length: GROUP }, (_, index) => (
        <Slot
          key={index}
          digit={value[from + index] ?? ""}
          onArrived={from + index === CODE_LENGTH - 1 ? onFilled : undefined}
        />
      ))}
    </View>
  );

  return (
    <View>
      <Animated.View
        onLayout={(event: LayoutChangeEvent) => {
          width.value = event.nativeEvent.layout.width;
        }}
        style={[{ alignItems: "center", flexDirection: "row" }, rowStyle]}
      >
        {group(0)}
        <View style={{ alignItems: "center", width: GROUP_GAP }}>
          <View
            style={{ backgroundColor: theme.line, height: BORDER, width: 8 }}
          />
        </View>
        {group(GROUP)}
        <Animated.View
          pointerEvents="none"
          style={[
            {
              borderColor: rejected ? theme.error : theme.action,
              borderCurve: "continuous",
              borderRadius: SLOT_RADIUS,
              borderWidth: BORDER,
              height: SLOT_HEIGHT,
              left: 0,
              position: "absolute",
              top: 0,
            },
            outlineStyle,
          ]}
        />
      </Animated.View>
      <Tray.TextInput
        accessibilityLabel="Code"
        autoFocus
        caretHidden
        keyboardAppearance={theme.isDark ? "dark" : "light"}
        maxLength={CODE_LENGTH}
        onChangeText={(text) => onChange(text.replace(/\D/g, ""))}
        textContentType="oneTimeCode"
        value={value}
        style={{
          bottom: 0,
          color: "transparent",
          left: 0,
          opacity: 0.02,
          position: "absolute",
          right: 0,
          top: 0,
        }}
      />
    </View>
  );
};
