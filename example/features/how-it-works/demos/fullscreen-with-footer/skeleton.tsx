import { FlagBadgeShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Choice,
  Heading,
  Lines,
  ScreenTitle,
  ScrollArea,
  type SkeletonStep,
} from "@/shared/skeleton";

// the names in the list
const CONTENTS = [76, 61, 61, 47, 46, 110, 125, 149, 53, 115, 115, 113, 80, 65];

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 109,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={258} />
        <Lines widths={[256, 271, 298, 272]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    scrolls: true,
    body: (
      <>
        <ScreenTitle title={[290]} detail={[321, 266]} />
        <ScrollArea gap={4}>
          {CONTENTS.map((width, index) => (
            <Choice key={index} title={width} selected={index === 0} />
          ))}
        </ScrollArea>
      </>
    ),
  },
];
