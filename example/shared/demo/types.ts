import type { ComponentType } from "react";
import type { SkeletonStep } from "@/shared/skeleton";

export type Demo = {
  id: string;
  label: string;
  component: ComponentType;
  steps: readonly SkeletonStep[];
  expands?: boolean;
  caption?: string;
  details: readonly (readonly [label: string, value: string])[];
};

export type DemoGroup = {
  id: string;
  label: string;
  demos: readonly Demo[];
};
