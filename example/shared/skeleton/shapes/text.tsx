import { type StyleProp, View, type ViewStyle } from "react-native";
import { useSkeletonColors } from "../colors";

// the line each text size takes up and the bar drawn on it
const SIZES = {
  screen: { bar: 15, line: 38 },
  title: { bar: 13, line: 30 },
  large: { bar: 11, line: 28 },
  medium: { bar: 10, line: 24 },
  small: { bar: 9, line: 22 },
} as const;

type TextSize = keyof typeof SIZES;
export type Tone = "strong" | "soft";

export const Bar = ({
  width,
  size = "medium",
  tone = "strong",
  color,
}: {
  width: number | `${number}%`;
  size?: TextSize;
  tone?: Tone;
  color?: string;
}) => {
  const colors = useSkeletonColors();
  const { bar, line } = SIZES[size];

  return (
    <View style={{ height: line, justifyContent: "center", width }}>
      <View
        style={{
          backgroundColor: color ?? colors[tone],
          borderRadius: bar / 2,
          height: bar,
        }}
      />
    </View>
  );
};

// a paragraph, one width for each of its lines
export const Lines = ({
  widths,
  size = "large",
  tone = "soft",
  align = "left",
  style,
}: {
  widths: readonly number[];
  size?: TextSize;
  tone?: Tone;
  align?: "left" | "center";
  style?: StyleProp<ViewStyle>;
}) => (
  <View
    style={[
      { alignItems: align === "center" ? "center" : "flex-start" },
      style,
    ]}
  >
    {widths.map((width, index) => (
      <Bar key={index} width={width} size={size} tone={tone} />
    ))}
  </View>
);

export const Heading = ({ width }: { width: number }) => (
  <Bar width={width} size="large" />
);

// a fullscreen page's title and the lines under it
export const ScreenTitle = ({
  title,
  detail,
}: {
  title: readonly number[];
  detail: readonly number[];
}) => (
  <View style={{ gap: 10, paddingBottom: 14 }}>
    <Lines widths={title} size="screen" tone="strong" />
    <Lines widths={detail} size="medium" />
  </View>
);
