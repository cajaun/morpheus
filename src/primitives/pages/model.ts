import React from "react";
import { TrayPage } from "../page";
import {
  isElementOfType,
  TrayPagesFooterSlot,
  TrayPagesHeaderSlot,
} from "./slots";

// page movement rules stay testable without rendering the pager
export const PAGE_SPRING_CONFIG = {
  stiffness: 600,
  damping: 48,
  mass: 1,
  overshootClamping: true,
} as const;

// clamp a page index to the registered range
export const clampPageIndex = (index: number, totalPages: number) => {
  if (totalPages <= 0) {
    return 0;
  }

  return Math.max(0, Math.min(index, totalPages - 1));
};

// current and transitioning pages stay mounted
export const isTrayPageInRenderWindow = (
  index: number,
  pageIndex: number,
  transitionFromIndex: number | null = null,
) => index === pageIndex || index === transitionFromIndex;

// a sliding page's offset in viewport widths, the two pages stay side by side even when the jump skips pages between them
export const resolvePageSlideOffset = (
  index: number,
  pageIndex: number,
  transitionFromIndex: number | null,
  progress: number,
) => {
  "worklet";

  if (transitionFromIndex === null || transitionFromIndex === pageIndex) {
    return index === pageIndex ? 0 : 1;
  }

  const travelled = Math.min(
    Math.max(
      (progress - transitionFromIndex) / (pageIndex - transitionFromIndex),
      0,
    ),
    1,
  );
  const direction = pageIndex > transitionFromIndex ? 1 : -1;

  return index === pageIndex
    ? direction * (1 - travelled)
    : -direction * travelled;
};

export type ParsedTrayPages = {
  header: React.ReactNode;
  footer: React.ReactNode;
  pages: React.ReactElement[];
};

// child parsing keeps pager structure apart from transition state
export const parseTrayPagesChildren = (
  children: React.ReactNode,
): ParsedTrayPages => {
  const pages: React.ReactElement[] = [];
  let header: React.ReactNode = null;
  let footer: React.ReactNode = null;

  React.Children.forEach(children, (child) => {
    if (isElementOfType(child, TrayPagesHeaderSlot)) {
      header = child.props.shell ? null : child.props.children;
      return;
    }

    if (isElementOfType(child, TrayPagesFooterSlot)) {
      footer = child;
      return;
    }

    if (isElementOfType(child, TrayPage)) {
      pages.push(child);
    }
  });

  return { header, footer, pages };
};
