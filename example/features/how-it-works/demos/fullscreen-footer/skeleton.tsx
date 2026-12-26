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

const CONTENTS = [76, 61, 61, 47, 46, 110, 125, 149, 53, 115, 115, 113, 80, 65];

export const STEPS: readonly SkeletonStep[] = [
  {
    title: 92,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={216} />
        <Lines widths={[270, 317, 38]} />
      </>
    ),
  },
  {
    screen: true,
    info: true,
    footer: true,
    scrolls: true,
    body: (
      <>
        <ScreenTitle title={[224]} detail={[320, 140]} />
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
