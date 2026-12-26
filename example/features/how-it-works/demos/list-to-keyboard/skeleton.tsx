import { View } from "react-native";
import {
  CountryRows,
  FlagBadgeShape,
  FlagStackShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Bar,
  Card,
  Dot,
  Field,
  Heading,
  Inline,
  Lines,
  ScrollArea,
  type SkeletonStep,
  ValueRows,
} from "@/shared/skeleton";

// the flag and the start of the number, then the number itself
const NumberShape = () => (
  <Card style={{ height: 58, justifyContent: "center", paddingHorizontal: 18 }}>
    <Inline gap={12}>
      <Inline gap={8}>
        <Dot size={26} />
        <Bar width={58} />
      </Inline>
      <Bar width={79} tone="soft" />
    </Inline>
  </Card>
);

const CODES = (
  <>
    <View style={{ marginTop: -4 }}>
      <Field width={190} height={54} icon />
    </View>
    <ScrollArea>
      <CountryRows detail={30} selected={17} />
    </ScrollArea>
  </>
);

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 134,
    footer: true,
    body: (
      <>
        <FlagStackShape count={5} />
        <Heading width={185} />
        <Lines widths={[263, 283, 265]} />
      </>
    ),
  },
  {
    title: 142,
    back: true,
    scrolls: true,
    body: CODES,
  },
  { title: 142, back: true, keyboard: true, scrolls: true, body: CODES },
  {
    title: 152,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <NumberShape />
        <Lines widths={[273]} size="small" />
      </>
    ),
  },
  {
    title: 87,
    back: true,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={241} />
        <Lines widths={[269, 80]} />
        <ValueRows rows={[[67, 143]]} />
      </>
    ),
  },
];
