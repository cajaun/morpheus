import { PictureCard } from "@/features/components/kit/skeleton";
import { Lines, type SkeletonStep } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 71,
    footer: true,
    body: (
      <>
        <PictureCard height={180} />
        <Lines widths={[260, 76]} size="small" />
      </>
    ),
  },
  {
    title: 232,
    back: true,
    footer: true,
    body: (
      <>
        <PictureCard height={180} />
        <Lines widths={[303]} size="small" />
      </>
    ),
  },
  {
    title: 214,
    back: true,
    body: (
      <>
        <PictureCard height={180} />
        <Lines widths={[273, 82]} size="small" />
      </>
    ),
  },
];
