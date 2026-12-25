import type { ReactNode } from "react";
import { View } from "react-native";
import { useSkeletonColors } from "../colors";
import {
  BUTTON_HEIGHT,
  PHONE_HEIGHT,
  PHONE_RADIUS,
  PHONE_WIDTH,
  RING,
  TRIGGER_BOTTOM,
  TRIGGER_INSET,
} from "../metrics";
import { Bar } from "../shapes/text";

// a phone at its real size, shrunk as one piece, with the page the tray opens over
export const Phone = ({
  scale,
  highlightsTrigger,
  children,
}: {
  scale: number;
  // the tray grows out of the button, so it is drawn like the tray's own
  highlightsTrigger: boolean;
  children: ReactNode;
}) => {
  const colors = useSkeletonColors();

  return (
    <View
      accessible
      accessibilityLabel="A drawing of the tray moving through its steps"
      style={{
        height: (PHONE_HEIGHT + RING * 2) * scale,
        width: (PHONE_WIDTH + RING * 2) * scale,
      }}
    >
      <View
        style={{
          borderColor: colors.ring,
          borderCurve: "continuous",
          borderRadius: PHONE_RADIUS + RING,
          borderWidth: 2,
          height: PHONE_HEIGHT + RING * 2,
          padding: RING - 2,
          transform: [{ scale }],
          transformOrigin: "top left",
          width: PHONE_WIDTH + RING * 2,
        }}
      >
        <View
          style={{
            backgroundColor: colors.screen,
            borderCurve: "continuous",
            borderRadius: PHONE_RADIUS,
            flex: 1,
            overflow: "hidden",
          }}
        >
          <View style={{ gap: 6, paddingHorizontal: 36, paddingTop: 88 }}>
            <Bar width={155} size="screen" />
            <Bar width={255} tone="soft" />
            <Bar width={186} tone="soft" />
          </View>
          <View
            style={{
              backgroundColor: highlightsTrigger
                ? colors.accent
                : colors.strong,
              borderRadius: BUTTON_HEIGHT / 2,
              bottom: TRIGGER_BOTTOM,
              height: BUTTON_HEIGHT,
              left: TRIGGER_INSET,
              position: "absolute",
              right: TRIGGER_INSET,
            }}
          />
          {children}
        </View>
      </View>
    </View>
  );
};
