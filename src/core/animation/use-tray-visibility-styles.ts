import {
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
} from "react-native-reanimated";
import {
  EXPAND_FROM_TRIGGER_CONTENT_REVEAL_PROGRESS,
  HORIZONTAL_MARGIN,
  SCREEN_WIDTH,
  TRAY_SHEET_BODY_HORIZONTAL_PADDING,
} from "../constants";
import type {
  TrayAnimatedStyleParams,
  TrayAnimationState,
} from "./tray-animated-style-types";
import { resolveCollapsedOriginFrame } from "./origin-frame";

type Params = Pick<
  TrayAnimatedStyleParams,
  "surfaceOpacity" | "transition"
> &
  Pick<
    TrayAnimationState,
    "originProgress" | "shouldUseOriginTransition" | "originFrame"
  >;

const EMPTY_STYLE = {};
const ZERO_CONTENT_PADDING_STYLE = {
  paddingHorizontal: 0,
  paddingBottom: 0,
  paddingTop: 0,
};

// surface content and footer visibility follow shell progress
export const useTrayVisibilityStyles = ({
  originFrame,
  originProgress,
  shouldUseOriginTransition,
  surfaceOpacity,
  transition,
}: Params) => {
  const surfaceVisibilityStyle = useAnimatedStyle(
    () => ({
      // the trigger-origin gate wins over ordinary visibility
      opacity:
        shouldUseOriginTransition &&
        !(originProgress.value > EXPAND_FROM_TRIGGER_CONTENT_REVEAL_PROGRESS)
          ? 0
          : surfaceOpacity.value,
    }),
    [originProgress, shouldUseOriginTransition, surfaceOpacity],
  );

  // one width for the footer row, the frame below lays the content out at it and useTrayFooterWidth hands it to the footer
  const footerContentWidth = useDerivedValue(() => {
    const sheetContentWidth =
      SCREEN_WIDTH -
      HORIZONTAL_MARGIN * 2 -
      TRAY_SHEET_BODY_HORIZONTAL_PADDING * 2;

    if (!shouldUseOriginTransition) {
      // visible footer content stays on the sheet grid in fullscreen
      return sheetContentWidth;
    }

    const measuredOrigin = resolveCollapsedOriginFrame(originFrame?.value, 0);
    // a measured trigger is the row's collapsed width, a footer origin without one starts on the sheet grid
    const collapsedWidth = measuredOrigin.measured
      ? measuredOrigin.width
      : transition?.origin === "fullScreenFooter"
        ? sheetContentWidth
        : measuredOrigin.width;

    // footer content narrows from the trigger width to the sheet grid
    return interpolate(originProgress.value, [0, 1], [
      collapsedWidth,
      sheetContentWidth,
    ]);
  }, [originFrame, originProgress, shouldUseOriginTransition, transition?.origin]);

  const footerContentFrameStyle = useAnimatedStyle(
    () => ({
      alignSelf: "center",
      width: footerContentWidth.value,
    }),
    [footerContentWidth],
  );

  return {
    contentPaddingStyle: ZERO_CONTENT_PADDING_STYLE,
    surfaceVisibilityStyle,
    originSurfaceVisibilityStyle: EMPTY_STYLE,
    contentRevealStyle: EMPTY_STYLE,
    footerVisibilityStyle: EMPTY_STYLE,
    footerContentFrameStyle,
    footerContentWidth,
  };
};
