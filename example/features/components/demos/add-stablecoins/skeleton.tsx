import { StablecoinsShape } from "@/features/components/kit/skeleton";
import type { SkeletonStep } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    footer: true,
    body: <StablecoinsShape top={36} gap={32} />,
  },
];
