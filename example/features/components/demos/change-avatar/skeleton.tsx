import { View } from "react-native";
import {
  Bar,
  Card,
  Dot,
  Inline,
  type SkeletonStep,
  StepButton,
  Tap,
} from "@/shared/skeleton";

const OptionShape = ({ width }: { width: number }) => (
  <Card
    outlined
    style={{
      alignItems: "center",
      borderRadius: 24,
      flexDirection: "row",
      gap: 19,
      height: 72,
      paddingHorizontal: 26,
    }}
  >
    <Dot size={42} />
    <Bar width={width} size="large" />
  </Card>
);

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 181,
    body: (
      <View style={{ gap: 16, paddingBottom: 4, paddingTop: 4 }}>
        <OptionShape width={124} />
        <OptionShape width={156} />
        <Tap>
          <OptionShape width={152} />
        </Tap>
      </View>
    ),
  },
  {
    title: 121,
    back: true,
    body: (
      <View style={{ alignItems: "center", gap: 32, paddingBottom: 4 }}>
        <Dot size={108} />
        <View style={{ gap: 12 }}>
          {[0, 1, 2, 3].map((row) => (
            <Inline key={row} gap={18}>
              {[0, 1, 2, 3, 4].map((column) => (
                <Dot
                  key={column}
                  size={44}
                  tone={(row + column) % 2 === 0 ? "strong" : "soft"}
                />
              ))}
            </Inline>
          ))}
        </View>
        <View style={{ alignSelf: "stretch", marginTop: -4 }}>
          <Tap>
            <StepButton />
          </Tap>
        </View>
      </View>
    ),
  },
];
