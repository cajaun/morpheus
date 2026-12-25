import { View } from "react-native";
import {
  Bar,
  Card,
  Dot,
  Field,
  Inline,
  type SkeletonStep,
  Stack,
  Tap,
} from "@/shared/skeleton";

// the names of the popular networks
const NETWORKS = [89, 49, 96, 45, 170];

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 106,
    back: true,
    body: (
      <Stack gap={12}>
        {NETWORKS.map((width, index) => (
          <Card
            key={index}
            outlined
            style={{
              alignItems: "center",
              borderRadius: 24,
              flexDirection: "row",
              gap: 16,
              height: 76,
              paddingHorizontal: 18,
            }}
          >
            <Dot size={40} />
            <Inline gap={10}>
              <Bar width={width} />
              <Bar width={62} size="small" tone="soft" />
            </Inline>
          </Card>
        ))}
        <Tap>
          <Card
            outlined
            style={{
              alignItems: "center",
              borderRadius: 24,
              flexDirection: "row",
              height: 76,
              justifyContent: "space-between",
              paddingHorizontal: 18,
            }}
          >
            <Bar width={153} />
            <Dot size={14} tone="soft" />
          </Card>
        </Tap>
      </Stack>
    ),
  },
  {
    title: 121,
    back: true,
    footer: true,
    body: (
      <>
        <Field width={70} height={56} icon />
        <View style={{ paddingBottom: 6 }}>
          {[96, 69, 107].map((width, index) => (
            <Inline key={index} gap={16} style={{ height: 68, paddingTop: 10 }}>
              <Dot size={40} />
              <Inline gap={10}>
                <Bar width={width} />
                <Bar width={62} size="small" tone="soft" />
              </Inline>
            </Inline>
          ))}
        </View>
      </>
    ),
  },
];
