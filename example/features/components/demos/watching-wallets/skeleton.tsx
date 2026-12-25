import { View } from "react-native";
import { OwnButton } from "@/features/components/kit/skeleton";
import {
  Bar,
  Dot,
  Lines,
  type SkeletonStep,
  useSkeletonColors,
} from "@/shared/skeleton";

const WalletsShape = () => {
  const colors = useSkeletonColors();

  return (
    <View style={{ paddingBottom: 4 }}>
      <View
        style={{
          backgroundColor: colors.strong,
          height: 200,
          justifyContent: "space-between",
          marginHorizontal: -28,
          paddingBottom: 24,
          paddingHorizontal: 28,
          paddingTop: 20,
        }}
      >
        <View style={{ alignItems: "flex-end" }}>
          <Dot size={34} tone="soft" />
        </View>
        <View>
          <Bar width={239} size="screen" color={colors.sheet} />
          <Bar width={258} size="small" color={colors.soft} />
        </View>
      </View>
      <Lines
        widths={[
          294, 297, 310, 316, 270, 255, 252, 295, 237, 310, 288, 301, 116,
        ]}
        style={{ paddingBottom: 19, paddingTop: 25 }}
      />
      <OwnButton />
    </View>
  );
};

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    body: <WalletsShape />,
  },
];
