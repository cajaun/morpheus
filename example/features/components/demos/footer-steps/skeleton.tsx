import { PictureCard } from "@/features/components/kit/skeleton";
import type { SkeletonStep } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 108,
    footer: true,
    body: <PictureCard height={150} />,
  },
  {
    title: 108,
    back: true,
    footer: true,
    body: <PictureCard height={300} />,
  },
  {
    title: 127,
    back: true,
    footer: true,
    body: <PictureCard height={500} />,
  },
  {
    title: 113,
    back: true,
    body: <PictureCard height={340} />,
  },
];
