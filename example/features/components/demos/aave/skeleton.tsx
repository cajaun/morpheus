import { Heading, Lines, type SkeletonStep } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 154,
    footer: true,
    body: (
      <>
        <Heading width={189} />
        <Lines widths={[281, 317, 317, 312, 304, 42]} />
      </>
    ),
  },
  {
    title: 156,
    back: true,
    footer: true,
    split: true,
    body: (
      <>
        <Heading width={195} />
        <Lines widths={[315, 270, 270, 270, 270, 270, 195]} />
        <Lines widths={[281, 317, 317, 312, 304, 42]} />
      </>
    ),
  },
  {
    title: 176,
    back: true,
    footer: true,
    body: (
      <>
        <Heading width={188} />
        <Lines widths={[270, 270, 270, 270, 270]} />
        <Lines widths={[281, 317, 317, 312, 304, 42]} />
      </>
    ),
  },
];
