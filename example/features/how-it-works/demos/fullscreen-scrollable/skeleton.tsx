import { FlagStackShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Bullet,
  Heading,
  Lines,
  ListLine,
  ScreenTitle,
  ScrollArea,
  type SkeletonStep,
} from "@/shared/skeleton";

const PEOPLE = [
  [109, 63],
  [105, 62],
  [87, 79],
  [102, 55],
  [123, 48],
  [109, 47],
  [135, 43],
  [102, 46],
  [105, 41],
  [100, 108],
  [117, 50],
  [100, 48],
  [82, 36],
  [118, 44],
  [100, 53],
] as const;

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 171,
    footer: true,
    body: (
      <>
        <FlagStackShape count={5} />
        <Heading width={212} />
        <Lines widths={[278, 286, 286]} />
        <Bullet width={212} />
        <Bullet width={240} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    scrolls: true,
    body: (
      <>
        <ScreenTitle title={[303]} detail={[285, 281]} />
        <ScrollArea>
          {PEOPLE.map(([name, city], index) => (
            <ListLine key={index} title={name} detail={city} trailing={92} />
          ))}
        </ScrollArea>
      </>
    ),
  },
];
