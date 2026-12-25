import { interpolate, useAnimatedStyle } from "react-native-reanimated";
import {
  BORDER_RADIUS,
  EXPAND_FROM_TRIGGER_COLLAPSED_FOOTER_INSET,
  HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  TRAY_FOOTER_PADDING_BOTTOM,
  TRAY_FOOTER_PADDING_TOP,
  TRAY_VERTICAL_PADDING,
} from "../constants";
import { resolveFooterBackingHeight } from "../footer-backdrop";
import { resolveBoundaryProgress } from "./frame-style-math";
import {
  resolveCollapsedOriginFrame,
  resolveOriginRestingBottom,
} from "./origin-frame";
import { resolveTrayKeyboardHeldTop } from "./with-tray-keyboard-hold";
import {
  EXPAND_FROM_TRIGGER_EXPANDED_FOOTER_HEIGHT,
  EXPAND_FROM_TRIGGER_EXPANDED_FOOTER_TOP_PADDING,
  type TrayFrameStyleParams,
} from "./frame-style-params";

// how far a footer's backing ends above the sheet's bottom edge, a style passes its shared values in itself, Reanimated never sees what a style reads through a function that closes over them
const resolveFooterBackingGap = ({
  progress,
  footerBottom,
  sourceFullScreen,
  targetFullScreen,
  heldTop,
}: {
  progress: number;
  footerBottom: number;
  sourceFullScreen: boolean;
  targetFullScreen: boolean;
  // where iOS keeps the shell across a boundary, it reaches below the screen by as much
  heldTop: number | null;
}) => {
  "worklet";

  if (heldTop !== null) {
    return footerBottom + heldTop;
  }

  return interpolate(
    progress,
    [0, 1],
    [sourceFullScreen ? footerBottom : 0, targetFullScreen ? footerBottom : 0],
  );
};

// frames of the fixed footer layer and the step footer layer
export const useTrayFooterFrameStyles = (
  params: TrayFrameStyleParams,
  {
    collapsedBottomInset,
    targetBottomInset,
    originBottomAnchor,
  }: {
    collapsedBottomInset: number;
    targetBottomInset: number;
    originBottomAnchor: number;
  },
) => {
  const {
    bottom,
    footerHeight,
    fullScreenBoundaryTransition,
    fullScreenBoundarySourceFullScreen,
    fullScreenBoundaryTargetFullScreen,
    fullScreen,
    hasFooter,
    morphProgress,
    originFrame,
    originProgress,
    shouldUseOriginTransition,
    surfaceOpacity,
    transitionGeneration,
    transitionStartedGeneration,
    transitionLayoutStartedGeneration,
    transitionCompletedGeneration,
    keyboardHold,
  } = params;

  // the step footer layer follows the sheet's horizontal inset and bottom edge across a fullscreen boundary like the fixed footer, its visibility is the surface's own
  const stepFooterContainerStyle = useAnimatedStyle(() => {
    const targetLeft = fullScreen ? 0 : HORIZONTAL_MARGIN;
    const footerBottom = HORIZONTAL_MARGIN + targetBottomInset;

    if (fullScreenBoundaryTransition) {
      const sourceFullScreen =
        fullScreenBoundarySourceFullScreen ?? !fullScreen;
      const targetFullScreen = fullScreenBoundaryTargetFullScreen ?? fullScreen;
      const sourceLeft = sourceFullScreen ? 0 : HORIZONTAL_MARGIN;
      const targetBoundaryLeft = targetFullScreen ? 0 : HORIZONTAL_MARGIN;
      const progress = resolveBoundaryProgress(
        morphProgress.value,
        transitionGeneration,
        transitionStartedGeneration?.value,
        transitionLayoutStartedGeneration?.value,
        transitionCompletedGeneration?.value,
        fullScreenBoundaryTransition,
      );
      const left = interpolate(
        progress,
        [0, 1],
        [sourceLeft, targetBoundaryLeft],
      );

      return {
        left,
        right: left,
        bottom: footerBottom,
        borderBottomLeftRadius: BORDER_RADIUS,
        borderBottomRightRadius: BORDER_RADIUS,
      };
    }

    return {
      left: targetLeft,
      right: targetLeft,
      bottom: footerBottom,
      borderBottomLeftRadius: BORDER_RADIUS,
      borderBottomRightRadius: BORDER_RADIUS,
    };
  }, [
    fullScreen,
    fullScreenBoundaryTransition,
    fullScreenBoundarySourceFullScreen,
    fullScreenBoundaryTargetFullScreen,
    morphProgress,
    targetBottomInset,
    transitionGeneration,
    transitionStartedGeneration,
    transitionLayoutStartedGeneration,
    transitionCompletedGeneration,
  ]);

  const footerContainerStyle = useAnimatedStyle(() => {
    const targetLeft = fullScreen ? 0 : HORIZONTAL_MARGIN;
    const targetRight = fullScreen ? 0 : HORIZONTAL_MARGIN;
    const resolvedFooterBottom = shouldUseOriginTransition
      ? resolveOriginRestingBottom(originFrame?.value, originBottomAnchor) +
        targetBottomInset
      : HORIZONTAL_MARGIN + targetBottomInset;
    const targetRadius = BORDER_RADIUS;
    const footerOpacity = hasFooter.value ? surfaceOpacity.value : 0;

    if (shouldUseOriginTransition) {
      // origin expansion is the footer's own presentation transition, step changes never reach this branch
      const progress = originProgress.value;
      // the paddings open on the same clock as the frame, so the ring around the controls stays even, a slower top padding left the frame's growth piled up below them
      const revealProgress = progress;
      const currentHorizontalInset = interpolate(
        revealProgress,
        [0, 1],
        [EXPAND_FROM_TRIGGER_COLLAPSED_FOOTER_INSET, TRAY_VERTICAL_PADDING],
      );
      const targetWidth = SCREEN_WIDTH - targetLeft - targetRight;
      // the footer collapses onto the same trigger frame as the shell
      const collapsed = resolveCollapsedOriginFrame(
        originFrame?.value,
        originBottomAnchor + collapsedBottomInset,
      );
      const currentLeft = interpolate(
        progress,
        [0, 1],
        [collapsed.left, targetLeft],
      );
      const currentWidth = interpolate(
        progress,
        [0, 1],
        [collapsed.width, targetWidth],
      );
      const targetFooterHeight = EXPAND_FROM_TRIGGER_EXPANDED_FOOTER_HEIGHT;
      const targetTop =
        SCREEN_HEIGHT - resolvedFooterBottom - targetFooterHeight;
      const collapsedTop = collapsed.top;

      return {
        opacity: footerOpacity,
        left: currentLeft,
        top: interpolate(progress, [0, 1], [collapsedTop, targetTop]),
        width: currentWidth,
        height: interpolate(
          progress,
          [0, 1],
          [collapsed.height, targetFooterHeight],
        ),
        paddingHorizontal: 0,
        paddingLeft: currentHorizontalInset,
        paddingRight: currentHorizontalInset,
        paddingTop: interpolate(
          revealProgress,
          [0, 1],
          [0, EXPAND_FROM_TRIGGER_EXPANDED_FOOTER_TOP_PADDING],
        ),
        paddingBottom: interpolate(
          revealProgress,
          [0, 1],
          [0, TRAY_FOOTER_PADDING_BOTTOM],
        ),
        right: "auto",
        bottom: "auto",
        borderTopLeftRadius: interpolate(
          progress,
          [0, 1],
          [collapsed.radius, 0],
        ),
        borderTopRightRadius: interpolate(
          progress,
          [0, 1],
          [collapsed.radius, 0],
        ),
        borderBottomLeftRadius: interpolate(
          progress,
          [0, 1],
          [collapsed.radius, targetRadius],
        ),
        borderBottomRightRadius: interpolate(
          progress,
          [0, 1],
          [collapsed.radius, targetRadius],
        ),
      };
    }

    if (fullScreenBoundaryTransition) {
      const sourceFullScreen =
        fullScreenBoundarySourceFullScreen ?? !fullScreen;
      const targetFullScreen = fullScreenBoundaryTargetFullScreen ?? fullScreen;
      const sourceLeft = sourceFullScreen ? 0 : HORIZONTAL_MARGIN;
      const targetBoundaryLeft = targetFullScreen ? 0 : HORIZONTAL_MARGIN;
      const progress = resolveBoundaryProgress(
        morphProgress.value,
        transitionGeneration,
        transitionStartedGeneration?.value,
        transitionLayoutStartedGeneration?.value,
        transitionCompletedGeneration?.value,
        fullScreenBoundaryTransition,
      );
      // the detached footer keeps one bottom anchor through the boundary transition
      const sourceBottom = resolvedFooterBottom;
      const targetBoundaryBottom = resolvedFooterBottom;

      return {
        opacity: footerOpacity,
        // the detached footer follows the shell clock when the presentation mode changes
        left: interpolate(progress, [0, 1], [sourceLeft, targetBoundaryLeft]),
        right: interpolate(progress, [0, 1], [sourceLeft, targetBoundaryLeft]),
        bottom: interpolate(
          progress,
          [0, 1],
          [sourceBottom, targetBoundaryBottom],
        ),
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        borderBottomLeftRadius: targetRadius,
        borderBottomRightRadius: targetRadius,
      };
    }

    return {
      opacity: footerOpacity,
      // fixed footers keep their screen position across step changes while the shell changes height
      left: targetLeft,
      right: targetRight,
      bottom: resolvedFooterBottom,
      borderTopLeftRadius: 0,
      borderTopRightRadius: 0,
      borderBottomLeftRadius: targetRadius,
      borderBottomRightRadius: targetRadius,
    };
  }, [
    bottom,
    collapsedBottomInset,
    footerHeight,
    fullScreenBoundaryTransition,
    fullScreenBoundarySourceFullScreen,
    fullScreenBoundaryTargetFullScreen,
    fullScreen,
    hasFooter,
    morphProgress,
    originFrame,
    originProgress,
    originBottomAnchor,
    shouldUseOriginTransition,
    surfaceOpacity,
    targetBottomInset,
    transitionGeneration,
    transitionStartedGeneration,
    transitionLayoutStartedGeneration,
    transitionCompletedGeneration,
  ]);

  // a footer's backing lives inside the sheet so the sheet's one rounded edge draws the corner, it is solid from the controls' top edge with a fade in the top padding above, and ends at the footer's bottom, which sits above the sheet's bottom only in fullscreen
  const backingSourceFullScreen = fullScreenBoundaryTransition
    ? (fullScreenBoundarySourceFullScreen ?? !fullScreen)
    : fullScreen;
  const backingTargetFullScreen = fullScreenBoundaryTransition
    ? (fullScreenBoundaryTargetFullScreen ?? fullScreen)
    : fullScreen;
  const footerBackingFrameStyle = useAnimatedStyle(() => {
    // the sheet already carries the surface opacity
    const opacity = hasFooter.value ? 1 : 0;

    if (shouldUseOriginTransition) {
      const progress = originProgress.value;
      // the paddings open on the same clock as the frame, so the ring around the controls stays even, a slower top padding left the frame's growth piled up below them
      const revealProgress = progress;
      // the footer frame grows out of the trigger and opens its top padding, the backing starts at the controls' top edge
      const collapsedHeight = resolveCollapsedOriginFrame(
        originFrame?.value,
        0,
      ).height;
      const height = resolveFooterBackingHeight(
        interpolate(
          progress,
          [0, 1],
          [collapsedHeight, EXPAND_FROM_TRIGGER_EXPANDED_FOOTER_HEIGHT],
        ),
        interpolate(
          revealProgress,
          [0, 1],
          [0, EXPAND_FROM_TRIGGER_EXPANDED_FOOTER_TOP_PADDING],
        ),
      );

      return { bottom: 0, height, opacity };
    }

    return {
      bottom: resolveFooterBackingGap({
        progress: resolveBoundaryProgress(
          morphProgress.value,
          transitionGeneration,
          transitionStartedGeneration?.value,
          transitionLayoutStartedGeneration?.value,
          transitionCompletedGeneration?.value,
          fullScreenBoundaryTransition,
        ),
        footerBottom: HORIZONTAL_MARGIN + targetBottomInset,
        sourceFullScreen: backingSourceFullScreen,
        targetFullScreen: backingTargetFullScreen,
        heldTop: fullScreenBoundaryTransition
          ? resolveTrayKeyboardHeldTop(keyboardHold)
          : null,
      }),
      height: resolveFooterBackingHeight(
        footerHeight.value,
        TRAY_FOOTER_PADDING_TOP,
      ),
      opacity,
    };
  }, [
    footerHeight,
    fullScreen,
    fullScreenBoundaryTransition,
    fullScreenBoundarySourceFullScreen,
    fullScreenBoundaryTargetFullScreen,
    hasFooter,
    keyboardHold,
    morphProgress,
    originFrame,
    originProgress,
    shouldUseOriginTransition,
    targetBottomInset,
    transitionGeneration,
    transitionStartedGeneration,
    transitionLayoutStartedGeneration,
    transitionCompletedGeneration,
  ]);

  // the fade fills the footer's top padding, which opens with the footer as it grows out of its trigger
  const footerBackingFadeStyle = useAnimatedStyle(() => {
    const paddingTop = shouldUseOriginTransition
      ? interpolate(
          originProgress.value,
          [0, 1],
          [0, EXPAND_FROM_TRIGGER_EXPANDED_FOOTER_TOP_PADDING],
        )
      : TRAY_FOOTER_PADDING_TOP;

    return { height: paddingTop + 1 };
  }, [originProgress, shouldUseOriginTransition]);

  const stepFooterBackingFrameStyle = useAnimatedStyle(
    () => ({
      bottom: resolveFooterBackingGap({
        progress: resolveBoundaryProgress(
          morphProgress.value,
          transitionGeneration,
          transitionStartedGeneration?.value,
          transitionLayoutStartedGeneration?.value,
          transitionCompletedGeneration?.value,
          fullScreenBoundaryTransition,
        ),
        footerBottom: HORIZONTAL_MARGIN + targetBottomInset,
        sourceFullScreen: backingSourceFullScreen,
        targetFullScreen: backingTargetFullScreen,
        heldTop: fullScreenBoundaryTransition
          ? resolveTrayKeyboardHeldTop(keyboardHold)
          : null,
      }),
    }),
    [
      fullScreen,
      fullScreenBoundaryTransition,
      fullScreenBoundarySourceFullScreen,
      fullScreenBoundaryTargetFullScreen,
      keyboardHold,
      morphProgress,
      targetBottomInset,
      transitionGeneration,
      transitionStartedGeneration,
      transitionLayoutStartedGeneration,
      transitionCompletedGeneration,
    ],
  );

  return {
    stepFooterContainerStyle,
    footerContainerStyle,
    footerBackingFrameStyle,
    footerBackingFadeStyle,
    stepFooterBackingFrameStyle,
  };
};
