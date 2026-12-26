import { View } from "react-native";
import { useSkeletonColors } from "../colors";
import { Card, Dot, Inline } from "./blocks";
import { Bar } from "./text";

export const Field = ({
  width,
  height = 58,
  icon = false,
  lead,
}: {
  // the text in it
  width: number;
  height?: number;
  icon?: boolean;
  // the size of a flag in front of the text
  lead?: number;
}) => (
  <Card
    style={{
      flexDirection: "row",
      gap: 12,
      height,
      paddingHorizontal: 18,
      paddingVertical: Math.min(16, (height - 24) / 2),
    }}
  >
    {icon ? <Dot size={20} tone="soft" /> : null}
    {lead ? <Dot size={lead} /> : null}
    <Bar width={width} tone="soft" />
  </Card>
);

// a row of equal boxes, one of them picked
export const Segments = ({
  count,
  height = 56,
  selected,
}: {
  count: number;
  height?: number;
  selected?: number;
}) => {
  const colors = useSkeletonColors();

  return (
    <Inline gap={10}>
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          style={{
            alignItems: "center",
            backgroundColor: index === selected ? colors.accent : colors.card,
            borderRadius: 18,
            flex: 1,
            height,
            justifyContent: "center",
          }}
        >
          <Bar
            width="45%"
            tone="soft"
            color={index === selected ? colors.sheet : undefined}
          />
        </View>
      ))}
    </Inline>
  );
};

export const Chips = ({
  widths,
  selected,
}: {
  widths: readonly number[];
  selected: number;
}) => {
  const colors = useSkeletonColors();

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
      {widths.map((width, index) => (
        <View
          key={index}
          style={{
            backgroundColor: index === selected ? colors.accent : colors.card,
            borderRadius: 23,
            height: 46,
            justifyContent: "center",
            paddingHorizontal: 18,
          }}
        >
          <Bar
            width={width - 36}
            size="small"
            tone="soft"
            color={index === selected ? colors.sheet : undefined}
          />
        </View>
      ))}
    </View>
  );
};

export const Toggle = ({ on = false }: { on?: boolean }) => {
  const colors = useSkeletonColors();

  return (
    <View
      style={{
        alignItems: on ? "flex-end" : "flex-start",
        backgroundColor: on ? colors.accent : colors.strong,
        borderRadius: 16,
        height: 31,
        justifyContent: "center",
        paddingHorizontal: 2,
        width: 51,
      }}
    >
      <Dot size={27} color={colors.sheet} />
    </View>
  );
};
