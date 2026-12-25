import { View } from "react-native";
import {
  Bar,
  Card,
  Divider,
  Dot,
  Inline,
  Toggle,
  useSkeletonColors,
} from "@/shared/skeleton";

export const SpeedShape = ({
  days,
  name,
  selected = false,
}: {
  days: number;
  name: number;
  selected?: boolean;
}) => {
  const colors = useSkeletonColors();

  return (
    <View
      style={{
        backgroundColor: selected ? colors.card : undefined,
        borderRadius: 30,
        flex: 1,
        gap: 6,
      }}
    >
      <View style={{ padding: 7 }}>
        <View
          style={{
            backgroundColor: colors.sheet,
            borderColor: colors.soft,
            borderRadius: 23,
            borderWidth: 3,
            height: 216,
            justifyContent: "space-between",
            padding: 14,
          }}
        >
          <Dot size={42} />
          <View>
            <Bar width={days} size="title" />
            <Bar width={98} size="small" tone="soft" />
            <Bar width={42} size="small" tone="soft" />
            <View style={{ paddingTop: 10 }}>
              <Bar width={38} />
            </View>
          </View>
        </View>
      </View>
      <Inline
        style={{
          height: 38,
          justifyContent: "space-between",
          paddingBottom: 14,
          paddingHorizontal: 16,
        }}
      >
        <Bar width={name} />
        {selected ? <Dot size={24} tone="accent" /> : null}
      </Inline>
    </View>
  );
};

export const WeightShape = () => {
  const colors = useSkeletonColors();

  return (
    <View
      style={{
        backgroundColor: colors.strong,
        borderRadius: 16,
        height: 34,
        width: 135,
      }}
    />
  );
};

export const SliderShape = () => {
  const colors = useSkeletonColors();

  return (
    <Inline gap={16} style={{ height: 48 }}>
      <Dot size={20} tone="soft" />
      <View style={{ flex: 1, justifyContent: "center" }}>
        <View
          style={{ backgroundColor: colors.soft, borderRadius: 4, height: 7 }}
        />
        <View
          style={{
            backgroundColor: colors.accent,
            borderRadius: 4,
            height: 7,
            position: "absolute",
            width: "32%",
          }}
        />
        <View style={{ left: "28%", position: "absolute" }}>
          <Dot size={30} />
        </View>
      </View>
      <Dot size={30} />
    </Inline>
  );
};

const SWITCHES = [
  [85, 178, false],
  [112, 197, true],
  [115, 153, true],
] as const;

export const SwitchesShape = () => (
  <Card>
    {SWITCHES.map(([label, detail, on], index) => (
      <View key={index}>
        {index > 0 ? <Divider inset={18} /> : null}
        <Inline
          style={{
            height: 75,
            justifyContent: "space-between",
            paddingHorizontal: 18,
          }}
        >
          <View>
            <Bar width={label} />
            <Bar width={detail} size="small" tone="soft" />
          </View>
          <Toggle on={on} />
        </Inline>
      </View>
    ))}
  </Card>
);
