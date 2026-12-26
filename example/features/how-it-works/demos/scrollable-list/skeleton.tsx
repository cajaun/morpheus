import {
  CountryRows,
  FlagBadgeShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Heading,
  Lines,
  ScrollArea,
  type SkeletonStep,
  ValueRows,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 180,
    scrolls: true,
    body: (
      <ScrollArea>
        <CountryRows selected={6} />
      </ScrollArea>
    ),
  },
  {
    title: 143,
    back: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={183} />
        <Lines widths={[291, 163]} />
        <ValueRows
          rows={[
            [42, 81],
            [91, 75],
            [130, 20],
          ]}
        />
      </>
    ),
  },
];
