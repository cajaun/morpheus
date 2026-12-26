import {
  HORIZONTAL_MARGIN,
  TRAY_FOOTER_PADDING_BOTTOM,
} from "../constants";
import { EXPAND_FROM_TRIGGER_EXPANDED_FOOTER_HEIGHT } from "../animation/frame-style-params";

export const resolveTrayOpenTravel = (
  resolveClosedTranslateY: (
    nextFooterHeight?: number,
    nextContentHeight?: number,
  ) => number,
  footerHeight: number,
  contentHeight: number,
) => resolveClosedTranslateY(footerHeight, contentHeight);

// close travel covers at least the current shell offset
export const resolveTrayCloseTravel = (
  resolveClosedTranslateY: () => number,
  currentTranslateY: number,
) => Math.max(resolveClosedTranslateY(), currentTranslateY);

// a tray on trigger geometry leaves the screen after its full height plus its anchor
export const resolveOriginClosedTranslateY = ({
  contentHeight,
  originTargetContentHeight,
  hasFooter,
  safeAreaBottom,
  fullScreenFooterOrigin,
}: {
  contentHeight: number;
  originTargetContentHeight: number;
  hasFooter: boolean;
  safeAreaBottom: number;
  fullScreenFooterOrigin: boolean;
}) => {
  const sheetContentHeight =
    originTargetContentHeight > 0 ? originTargetContentHeight : contentHeight;
  const footerHeight = hasFooter
    ? EXPAND_FROM_TRIGGER_EXPANDED_FOOTER_HEIGHT
    : 0;
  const bottomAnchor = fullScreenFooterOrigin
    ? HORIZONTAL_MARGIN + TRAY_FOOTER_PADDING_BOTTOM
    : safeAreaBottom;

  return sheetContentHeight + footerHeight + bottomAnchor;
};
