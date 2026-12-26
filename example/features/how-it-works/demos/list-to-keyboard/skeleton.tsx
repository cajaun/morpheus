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
  Tap,
  ValueRows,
} from "@/shared/skeleton";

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

const LIST = (
  <ScrollArea>
    <CountryRows detail={30} selected={17} />
  </ScrollArea>
);
const SEARCH = <Field width={190} height={54} icon />;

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
    body: (
      <>
        <View style={{ marginTop: -4 }}>
          <Tap>{SEARCH}</Tap>
        </View>
        {LIST}
      </>
    ),
  },
  {
    title: 142,
    back: true,
    keyboard: true,
    scrolls: true,
    body: (
      <>
        <View style={{ marginTop: -4 }}>{SEARCH}</View>
        {LIST}
      </>
    ),
  },
  {
    title: 152,
    back: true,
    keyboard: "numbers",
    footer: true,
    body: (
      <>
        <NumberShape />
        <Lines widths={[189]} size="small" />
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
