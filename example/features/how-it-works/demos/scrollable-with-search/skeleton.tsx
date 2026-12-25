import { View } from "react-native";
import { FlagBadgeShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Bullet,
  Field,
  Heading,
  Lines,
  ListLine,
  ScrollArea,
  type SkeletonStep,
} from "@/shared/skeleton";

const CITY_ROWS = [
  [114, 101],
  [64, 110],
  [99, 46],
  [57, 75],
  [113, 79],
  [110, 102],
  [82, 110],
  [126, 74],
  [63, 56],
  [88, 69],
  [57, 59],
  [66, 66],
  [73, 112],
  [106, 77],
] as const;

const CITIES = (
  <>
    <View style={{ marginTop: -4 }}>
      <Field width={130} height={54} icon />
    </View>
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
  </>
);

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 105,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={234} />
        <Lines widths={[282, 297, 309, 148]} />
        <Bullet width={206} />
      </>
    ),
  },
  {
    title: 171,
    back: true,
    footer: true,
    scrolls: true,
    body: CITIES,
  },
  {
    title: 171,
    back: true,
    keyboard: true,
    footer: true,
    scrolls: true,
    body: CITIES,
  },
];
