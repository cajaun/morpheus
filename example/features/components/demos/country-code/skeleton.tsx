import { View } from "react-native";
import {
  Bar,
  Card,
  Dot,
  Field,
  Inline,
  Lines,
  ScrollArea,
  type SkeletonStep,
} from "@/shared/skeleton";

// the names in the list
const COUNTRIES = [
  209, 98, 90, 91, 95, 60, 56, 76, 94, 52, 93, 66, 88, 63, 81, 70, 45, 47, 78,
];

const PictureCard = () => (
  <Card
    style={{
      alignItems: "center",
      borderRadius: 24,
      height: 260,
      justifyContent: "center",
    }}
  >
    <Dot size={72} />
  </Card>
);

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 161,
    footer: true,
    body: <Lines widths={[266, 299, 60]} size="small" />,
  },
  {
    title: 171,
    back: true,
    footer: true,
    scrolls: true,
    body: (
      <>
        <View style={{ marginTop: -4 }}>
          <Field width={130} height={52} icon />
        </View>
        <ScrollArea>
          {COUNTRIES.map((width, index) => (
            <Inline key={index} gap={8} style={{ height: 56 }}>
              <Bar width={width} />
              <Bar width={32} size="small" tone="soft" />
            </Inline>
          ))}
        </ScrollArea>
      </>
    ),
  },
  {
    title: 196,
    back: true,
    footer: true,
    slides: true,
    body: (
      <>
        <PictureCard />
        <Lines widths={[293, 94]} size="small" />
      </>
    ),
  },
  {
    title: 79,
    back: true,
    footer: true,
    slides: true,
    body: (
      <>
        <PictureCard />
        <Lines widths={[289, 52]} size="small" />
      </>
    ),
  },
];
