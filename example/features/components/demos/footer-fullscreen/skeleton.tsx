import { PictureCard } from "@/features/components/kit/skeleton";
import { Lines, type SkeletonStep } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 71,
    footer: true,
    body: <PictureCard height={160} />,
  },
  {
    screen: true,
    footer: true,
    page: { index: 0, count: 2 },
    body: <PictureCard height={422} title={149} />,
  },
  {
    screen: true,
    page: { index: 0, count: 2 },
    body: (
      <>
        <PictureCard height={422} title={147} />
        <Lines widths={[308, 176]} size="small" />
      </>
    ),
  },
];
