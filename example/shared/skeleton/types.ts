import type { ReactNode } from "react";

type SkeletonSheet = {
  // the title's width, a sheet without one draws its own top
  title?: number;
  // the step's content, built from the shapes and as tall as they are
  body: ReactNode;
  footer?: boolean;
};

export type SkeletonStep = SkeletonSheet & {
  // a fullscreen step
  screen?: boolean;
  // the header's left button goes back instead of the right one closing
  back?: boolean;
  // the header has a button of its own on the right
  info?: boolean;
  // which of the fullscreen pages this is
  page?: { index: number; count: number };
  // the footer splits into two buttons
  split?: boolean;
  keyboard?: boolean;
  // the step slides in from the right instead of fading
  slides?: boolean;
  // the body holds a ScrollArea, it is dragged before the tap
  scrolls?: boolean;
  // the tap that leaves this step lands on the header's right button, otherwise on the body's Tap or on the footer
  tapsInfo?: boolean;
  // nothing in the tray changes from the step before, a tray opened over it comes or goes
  holds?: boolean;
  // a second tray over this step, sliding in or growing out of the footer
  over?: SkeletonSheet & { open: "slide" | "expand" };
};
