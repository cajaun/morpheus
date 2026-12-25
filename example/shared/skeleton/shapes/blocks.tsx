import type { ReactNode } from "react";
import { type StyleProp, View, type ViewStyle } from "react-native";
import { useSkeletonColors } from "../colors";
import { BUTTON_HEIGHT } from "../metrics";
import type { Tone } from "./text";

// anything round, a flag, an icon or a button
export const Dot = ({
  size,
  tone = "strong",
  color,
}: {
  size: number;
  tone?: Tone | "accent";
  color?: string;
}) => {
  const colors = useSkeletonColors();

  return (
    <View
      style={{
        backgroundColor: color ?? colors[tone],
        borderRadius: size / 2,
        height: size,
        width: size,
      }}
    />
  );
};

// a surface with something on it, an outlined one is the same card without a fill
export const Card = ({
  children,
  outlined = false,
  color,
  style,
}: {
  children?: ReactNode;
  outlined?: boolean;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) => {
  const colors = useSkeletonColors();

  return (
    <View
      style={[
        {
          backgroundColor: outlined ? undefined : (color ?? colors.card),
          borderColor: colors.soft,
          borderRadius: 22,
          borderWidth: outlined ? 3 : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

export const Stack = ({
  children,
  gap,
  style,
}: {
  children: ReactNode;
  gap: number;
  style?: StyleProp<ViewStyle>;
}) => <View style={[{ gap }, style]}>{children}</View>;

export const Inline = ({
  children,
  gap = 0,
  style,
}: {
  children: ReactNode;
  gap?: number;
  style?: StyleProp<ViewStyle>;
}) => (
  <View style={[{ alignItems: "center", flexDirection: "row", gap }, style]}>
    {children}
  </View>
);

// a button that belongs to its step and leaves with it
export const StepButton = ({
  tone = "accent",
}: {
  tone?: "accent" | "soft";
}) => {
  const colors = useSkeletonColors();

  return (
    <View
      style={{
        backgroundColor: colors[tone],
        borderRadius: BUTTON_HEIGHT / 2,
        height: BUTTON_HEIGHT,
      }}
    />
  );
};

export const Divider = ({ inset = 0 }: { inset?: number }) => {
  const colors = useSkeletonColors();

  return (
    <View
      style={{
        backgroundColor: colors.soft,
        height: 1,
        marginHorizontal: inset,
      }}
    />
  );
};
