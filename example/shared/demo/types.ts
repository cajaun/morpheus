import type { ComponentType } from "react";
import type { SkeletonStep } from "@/shared/skeleton";

export type Demo = {
  id: string;
  label: string;
  component: ComponentType;
  // what the drawing on the page plays, step by step
  steps: readonly SkeletonStep[];
  // the drawing's tray grows out of its button
  expands?: boolean;
  // a line under the drawing about the one behavior the demo shows
  caption?: string;
  // rows of the card under the drawing
  details: readonly (readonly [label: string, value: string])[];
  // a demo that is a whole screen, "bare" also hides the navigation header
  scene?: "header" | "bare";
};

export type DemoGroup = {
  id: string;
  label: string;
  demos: readonly Demo[];
};
