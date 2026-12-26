import { FlagStackShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Bullet,
  Heading,
  Lines,
  ListLine,
  ScreenTitle,
  ScrollArea,
  type SkeletonStep,
  ValueRows,
} from "@/shared/skeleton";

const PEOPLE = [
  [90, 52],
  [87, 51],
  [72, 66],
  [85, 46],
  [102, 40],
  [90, 39],
  [112, 36],
  [85, 38],
  [87, 34],
  [83, 90],
  [97, 42],
  [83, 40],
  [68, 30],
  [98, 37],
  [83, 44],
] as const;

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 141,
    footer: true,
    body: (
      <>
        <FlagStackShape count={5} />
        <Heading width={176} />
        <Lines widths={[314, 285, 83]} />
        <Bullet width={176} />
        <Bullet width={197} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    scrolls: true,
    body: (
      <>
        <ScreenTitle title={[245]} detail={[311, 150]} />
        <ScrollArea>
          {PEOPLE.map(([name, city], index) => (
            <ListLine
              key={index}
              title={name}
              detail={city}
              selected={index < 2}
            />
          ))}
        </ScrollArea>
      </>
    ),
  },
  {
    title: 125,
    back: true,
    footer: true,
    body: (
      <>
        <FlagStackShape count={2} />
        <Heading width={163} />
        <Lines widths={[254, 248, 207]} />
        <ValueRows
          rows={[
            [84, 83],
            [51, 9],
          ]}
        />
      </>
    ),
  },
];
