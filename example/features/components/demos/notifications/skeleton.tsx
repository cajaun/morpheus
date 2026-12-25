import { View } from "react-native";
import { OwnButton } from "@/features/components/kit/skeleton";
import { Bar, Card, type SkeletonStep, Toggle } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 157,
    body: (
      <>
        <Card
          style={{
            alignItems: "center",
            borderRadius: 24,
            flexDirection: "row",
            height: 64,
            justifyContent: "space-between",
            paddingHorizontal: 16,
          }}
        >
          <Bar width={210} size="large" />
          <Toggle on />
        </Card>
        <View style={{ paddingTop: 12 }}>
          <OwnButton />
        </View>
      </>
    ),
  },
];
