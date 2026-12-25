import { NameShape } from "@/features/components/kit/skeleton";
import { Heading, Lines, type SkeletonStep } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 138,
    footer: true,
    body: (
      <>
        <Lines widths={[283, 50]} tone="strong" />
        <Lines widths={[264, 263, 197]} size="medium" />
      </>
    ),
  },
  {
    title: 103,
    back: true,
    footer: true,
    body: (
      <>
        <Heading width={197} />
        <Lines widths={[264, 269, 278, 208, 302, 258]} size="medium" />
        <Lines widths={[296, 276, 281, 272, 315, 251]} size="medium" />
      </>
    ),
  },
  {
    screen: true,
    keyboard: true,
    footer: true,
    info: true,
    page: { index: 0, count: 3 },
    body: (
      <>
        <NameShape />
      </>
    ),
  },
  {
    title: 160,
    back: true,
    footer: true,
    body: (
      <>
        <Heading width={143} />
        <Lines widths={[287, 283, 230]} size="medium" />
      </>
    ),
  },
];
