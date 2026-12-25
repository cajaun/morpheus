import {
  AddressShape,
  DetailsShape,
  MethodsShape,
} from "@/features/components/kit/skeleton";
import type { SkeletonStep } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 264,
    body: <MethodsShape />,
  },
  {
    title: 241,
    back: true,
    keyboard: true,
    footer: true,
    body: <AddressShape />,
  },
  {
    title: 193,
    back: true,
    keyboard: true,
    footer: true,
    body: <DetailsShape />,
  },
];
