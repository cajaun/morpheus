import { View } from "react-native";
import {
  FlagBadgeShape,
  PlaceShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Bullet,
  Field,
  Heading,
  Lines,
  ListLine,
  ScrollArea,
  type SkeletonStep,
  Tap,
  ValueRows,
} from "@/shared/skeleton";

const CITY_ROWS = [
  [95, 84],
  [53, 91],
  [82, 38],
  [47, 62],
  [94, 66],
  [91, 85],
  [68, 91],
  [105, 61],
  [52, 46],
  [73, 57],
  [47, 49],
  [55, 55],
  [61, 93],
  [88, 64],
] as const;

const SEARCH = <Field width={105} height={54} icon />;
const LIST = (
  <ScrollArea>
    {CITY_ROWS.map(([city, country], index) => (
      <ListLine
        key={index}
        title={city}
        detail={country}
        selected={index === 9}
      />
    ))}
  </ScrollArea>
);

export const STEPS: readonly SkeletonStep[] = [
  {
    title: 87,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={167} />
        <Lines widths={[299, 294, 244]} />
        <Bullet width={169} />
      </>
    ),
  },
  {
    title: 138,
    back: true,
    footer: true,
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
    title: 138,
    back: true,
    keyboard: true,
    footer: true,
    scrolls: true,
    body: (
      <>
        <View style={{ marginTop: -4 }}>{SEARCH}</View>
        {LIST}
      </>
    ),
  },
  {
    title: 65,
    back: true,
    footer: true,
    body: (
      <>
        <PlaceShape title={74} detail={59} />
        <Lines widths={[282, 198]} />
        <ValueRows
          rows={[
            [105, 54],
            [92, 55],
            [109, 51],
          ]}
        />
      </>
    ),
  },
];
