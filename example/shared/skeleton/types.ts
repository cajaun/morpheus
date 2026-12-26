import type { ReactNode } from "react";

type SkeletonSheet = {
  title?: number;
  body: ReactNode;
  footer?: boolean;
};

export type SkeletonStep = SkeletonSheet & {
  screen?: boolean;
  back?: boolean;
  info?: boolean;
  page?: { index: number; count: number };
  split?: boolean;
  keyboard?: boolean | "numbers";
  slides?: boolean;
  scrolls?: boolean;
  tapsInfo?: boolean;
  holds?: boolean;
  over?: SkeletonSheet & { open: "slide" | "expand" };
};
