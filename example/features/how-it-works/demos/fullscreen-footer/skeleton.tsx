import { FlagBadgeShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Choice,
  Heading,
  Lines,
  ScreenTitle,
  ScrollArea,
  type SkeletonStep,
  ValueRows,
} from "@/shared/skeleton";

// the names in the list
const CONTENTS = [76, 61, 61, 47, 46, 110, 125, 149, 53, 115, 115, 113, 80, 65];

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 92,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={216} />
        <Lines widths={[271, 278, 228, 101]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    scrolls: true,
    body: (
      <>
        <ScreenTitle title={[237]} detail={[262, 218]} />
        <ScrollArea gap={4}>
          {CONTENTS.map((width, index) => (
            <Choice key={index} title={width} selected={index === 0} />
          ))}
        </ScrollArea>
      </>
    ),
  },
  {
    title: 148,
    back: true,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={204} />
        <Lines widths={[307, 200]} />
        <ValueRows
          rows={[
            [70, 135],
            [50, 64],
          ]}
        />
      </>
    ),
  },
];
