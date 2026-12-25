import { View } from "react-native";
import { useSkeletonColors } from "../colors";
import { Card, Divider, Dot, Inline } from "./blocks";
import { Bar } from "./text";

// a row to pick or a card that leads somewhere, a picked one shows its tick
export const Choice = ({
  title,
  detail,
  lead = 28,
  leadWidth = 32,
  selected,
}: {
  title: number;
  detail?: number;
  // the size of its icon or flag
  lead?: number;
  leadWidth?: number;
  selected?: boolean;
}) => {
  const colors = useSkeletonColors();

  return (
    <Inline
      gap={14}
      style={{
        backgroundColor: selected === false ? undefined : colors.card,
        borderRadius: 22,
        minHeight: 68,
        paddingHorizontal: 18,
        paddingVertical: 14,
      }}
    >
      <View style={{ width: leadWidth }}>
        <Dot size={lead} />
      </View>
      <View style={{ flex: 1, gap: 1 }}>
        <Bar width={title} />
        {detail ? <Bar width={detail} size="small" tone="soft" /> : null}
      </View>
      {selected === undefined ? (
        <Dot size={12} tone="soft" />
      ) : selected ? (
        <Dot size={24} tone="accent" />
      ) : null}
    </Inline>
  );
};

// a card of labels and their values
export const ValueRows = ({
  rows,
}: {
  rows: readonly (readonly [label: number, value: number])[];
}) => (
  <Card>
    {rows.map(([label, value], index) => (
      <View key={index}>
        {index > 0 ? <Divider inset={18} /> : null}
        <Inline
          style={{
            height: 58,
            justifyContent: "space-between",
            paddingHorizontal: 18,
          }}
        >
          <Bar width={label} tone="soft" />
          <Bar width={value} />
        </Inline>
      </View>
    ))}
  </Card>
);

// an icon and a line with nothing around them
export const Bullet = ({ width }: { width: number }) => (
  <Inline gap={14}>
    <View style={{ height: 28, justifyContent: "center", width: 32 }}>
      <Dot size={24} />
    </View>
    <Bar width={width} />
  </Inline>
);

// one line of a long list
export const ListLine = ({
  title,
  detail,
  lead = 40,
  trailing,
  selected = false,
  height = 64,
}: {
  title: number;
  detail?: number;
  lead?: number;
  // the width of a button at the end
  trailing?: number;
  selected?: boolean;
  height?: number;
}) => {
  const colors = useSkeletonColors();

  return (
    <Inline gap={14} style={{ height }}>
      {selected ? (
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 22,
            bottom: 2,
            left: -14,
            position: "absolute",
            right: -14,
            top: 2,
          }}
        />
      ) : null}
      {lead > 0 ? <Dot size={lead} /> : null}
      <View style={{ flex: 1 }}>
        <Bar width={title} />
        {detail ? <Bar width={detail} size="small" tone="soft" /> : null}
      </View>
      {selected ? <Dot size={24} tone="accent" /> : null}
      {trailing ? (
        <View
          style={{
            backgroundColor: colors.accent,
            borderRadius: 19,
            height: 38,
            width: trailing,
          }}
        />
      ) : null}
    </Inline>
  );
};
