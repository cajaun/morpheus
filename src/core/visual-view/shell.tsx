import React, { useCallback, useMemo, useRef } from "react";
import { StyleSheet } from "react-native";
import { TrayContentCommitTargetContext } from "../tray-content-commit";
import {
  createTrayLayoutFollowerTransition,
  createTrayLayoutTransition,
} from "../animation/tray-layout";
import { isTrayInstrumentationEnabled } from "../../telemetry/config";
import {
  resolveTrayContentMotionDirection,
  resolveTrayContentSlide,
} from "../transition-motion-direction";
import {
  doesKeyboardCarryBoundary,
  doesKeyboardStayAcrossBoundary,
  doesShellMoveNativelyAcrossBoundary,
  resolveKeyboardSheetTransitionIntent,
} from "../input/keyboard-transition";
import {
  isSheetFrameForTransition,
  resolveTransitionEndpointKey,
} from "../controller/tray-sheet-frame";
import {
  NO_KEYBOARD_BOUNDARY,
  NO_KEYBOARD_BOUNDARY_FULL_SCREEN,
  TrayDragOffsetContext,
  TrayFixedFooterHeightContext,
  TrayKeyboardBoundaryContext,
  TrayKeyboardGateContext,
  TrayShellTransitionContext,
  TraySheetFrameProvider,
  type TrayShellTransitionValue,
} from "./contexts";
import {
  areTrayVisualShellPropsEqual,
  type TrayVisualShellProps,
  type TrayBoundaryMotionParams,
  type TraySurfaceProps,
} from "./props";
import { TrayBoundaryMotionRegion } from "./boundary-motion-region";
import { TrayVisualShellContent } from "./shell-content";
import { useShellContentCommitTarget } from "./use-shell-content-commit-target";
import { useShellLayoutPolicyLog } from "./use-shell-layout-policy-log";

// a stable wrapper calls the latest layout handler, native layout events arrive after the commit that rendered them
export const useStableLayoutHandler = <Args extends unknown[], Result>(
  handler: (...args: Args) => Result,
) => {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  return useCallback((...args: Args) => handlerRef.current(...args), []);
};

// the visual subtree renders apart from the controller host and skips unrelated host commits
export const TrayVisualShell = React.memo(
  ({
    assignmentId = 0,
    prepared = false,
    style,
    rootTrayId,
    trayId,
    keyboardStickyCapable = true,
    fullScreenMotionCapable = true,
    fullScreen,
    transition,
    transitionContract,
    visible,
    shared,
    state,
    renderSnapshotStore,
    renderSnapshotOverride,
    handlers,
    interactionStateRef,
  }: TrayVisualShellProps) => {
    const {
      translateY,
      contentHeight,
      footerHeight,
      hasFooter,
      surfaceOpacity,
      progress,
      originProgress,
      originTargetContentHeight,
      originFrame,
      morphProgress,
      transitionGenerationValue,
      fullScreenChangedValue,
      transitionStartedAt,
      transitionStartedGeneration,
      transitionLayoutStartedGeneration,
      transitionCompletedGeneration,
    } = shared;
    const keyboardGate = React.useContext(TrayKeyboardGateContext);
    const {
      layoutEnabled,
      contentHeightSnapshot,
      preparedSheetFrame,
      renderedHeader: fallbackHeader,
      renderedFooter: fallbackFooter,
      renderedContent: fallbackContent,
      renderedTrayId: fallbackTrayId,
      renderedFullScreen: fallbackFullScreen,
      renderedFullScreenBackgroundScale: fallbackSnapshotBackgroundScale,
      frameFullScreen,
      renderedFullScreenSafeAreaTop: fallbackSafeAreaTop,
      renderedContainerStyle: fallbackContainerStyle,
      renderedClassName: fallbackClassName,
      renderedFooterStyle: fallbackFooterStyle,
    } = state;
    // committed shell values, TraySurface reads step payloads from the snapshot store
    const renderedHeader = fallbackHeader;
    const renderedFooter = fallbackFooter;
    const renderedContent = fallbackContent;
    const renderedTrayId = fallbackTrayId;
    const renderedFullScreen = fallbackFullScreen;
    const renderedFullScreenBackgroundScale =
      fallbackSnapshotBackgroundScale ?? 1;
    const renderedFullScreenSafeAreaTop = fallbackSafeAreaTop ?? false;
    const renderedContainerStyle = fallbackContainerStyle;
    const renderedClassName = fallbackClassName;
    const renderedFooterStyle = fallbackFooterStyle;
    const {
      handleContentLayout: latestHandleContentLayout,
      handleVisibleFooterLayout: latestHandleVisibleFooterLayout,
      handleShellLayout: latestHandleShellLayout,
      handleLayoutTransitionConfigured,
      handleLayoutTransitionStart,
      handleLayoutTransitionComplete,
    } = handlers;

    const handleContentLayout = useStableLayoutHandler(
      latestHandleContentLayout,
    );
    const handleVisibleFooterLayout = useStableLayoutHandler(
      latestHandleVisibleFooterLayout,
    );
    const handleShellLayout = useStableLayoutHandler(latestHandleShellLayout);
    const trayIdRef = useRef(trayId);
    trayIdRef.current = trayId;

    // resolve direction during render so entering and exiting content share one transition snapshot
    const contentMotionDirection =
      resolveTrayContentMotionDirection(transitionContract);
    const contentSlide = resolveTrayContentSlide(transitionContract);
    const presentationFullScreen = renderedFullScreen;
    const isFullScreenBoundaryTransition =
      transitionContract?.fullScreenChanged ?? false;
    const keyboardTransitionIntent =
      resolveKeyboardSheetTransitionIntent(transitionContract);
    const { isSheetStepTransition } = keyboardTransitionIntent;
    const keyboardStepTransition =
      isSheetStepTransition &&
      (keyboardTransitionIntent.sourceOwnsKeyboard ||
        keyboardTransitionIntent.targetOwnsKeyboard);
    const keyboardStaysBetweenSheets =
      isSheetStepTransition &&
      keyboardTransitionIntent.sourceOwnsKeyboard &&
      keyboardTransitionIntent.targetOwnsKeyboard;
    const instrumentationEnabled = isTrayInstrumentationEnabled();
    const shouldUseOriginTransition =
      transition?.open === "expandFromTrigger" && !presentationFullScreen;
    // a trigger-origin presentation can enter through a fullscreen parent, so boundary participants mount from the first render
    const requiresFullScreenMotion =
      fullScreenMotionCapable ||
      fullScreen ||
      presentationFullScreen ||
      frameFullScreen ||
      transition?.open === "expandFromTrigger" ||
      transitionContract?.fullScreenChanged === true ||
      transitionContract?.from?.mode === "fullScreen" ||
      transitionContract?.to?.mode === "fullScreen";

    // drag waits for layout and keyboard state
    const hasValidBoundarySheetFrame = isSheetFrameForTransition(
      preparedSheetFrame,
      transitionContract?.generation,
      undefined,
      resolveTransitionEndpointKey(transitionContract?.to),
    );
    const boundaryGeometryReady =
      !isFullScreenBoundaryTransition ||
      transitionContract?.to?.mode === "fullScreen" ||
      hasValidBoundarySheetFrame;
    // a boundary into a sheet holds its frame until it lands, the frame's release is the landing
    const framedBoundaryRef = useRef(0);
    const boundaryGeneration = isFullScreenBoundaryTransition
      ? (transitionContract?.generation ?? 0)
      : 0;
    const framesBoundary = boundaryGeneration > 0 && hasValidBoundarySheetFrame;

    if (framesBoundary) {
      framedBoundaryRef.current = boundaryGeneration;
    }

    const boundaryMoving =
      boundaryGeneration > 0 &&
      (framesBoundary || framedBoundaryRef.current !== boundaryGeneration);
    const keyboardCarriesBoundary =
      doesKeyboardCarryBoundary(transitionContract);
    const keyboardStays = doesKeyboardStayAcrossBoundary(transitionContract);
    const boundarySheetHeight = framesBoundary
      ? (preparedSheetFrame?.totalHeight ?? null)
      : null;
    const boundaryFromFullScreen =
      transitionContract?.from?.mode === "fullScreen";
    const boundaryToFullScreen =
      transitionContract?.to?.mode === "fullScreen";
    const keyboardBoundary = useMemo(
      () =>
        boundaryGeneration > 0
          ? {
              carries: keyboardCarriesBoundary,
              stays: keyboardStays,
              moving: boundaryMoving,
              sheetHeight: boundarySheetHeight,
              fromFullScreen: boundaryFromFullScreen,
              toFullScreen: boundaryToFullScreen,
            }
          : presentationFullScreen
            ? NO_KEYBOARD_BOUNDARY_FULL_SCREEN
            : NO_KEYBOARD_BOUNDARY,
      [
        boundaryGeneration,
        boundaryMoving,
        boundaryFromFullScreen,
        boundarySheetHeight,
        boundaryToFullScreen,
        keyboardCarriesBoundary,
        keyboardStays,
        presentationFullScreen,
      ],
    );
    const shouldUseLayoutAnimation =
      layoutEnabled && !isFullScreenBoundaryTransition;
    const hasStepContentTransition =
      transitionContract?.stepChanged === true ||
      transitionContract?.pageChanged === true;
    const { contentCommittedGeneration, contentCommitTarget } =
      useShellContentCommitTarget({
        trayId,
        withoutResizeEnabled:
          hasStepContentTransition &&
          shouldUseLayoutAnimation &&
          !isFullScreenBoundaryTransition,
        transitionGeneration: transitionContract?.generation ?? 0,
        transitionStartedAt,
        transitionStartedGeneration,
        transitionLayoutStartedGeneration,
        transitionCompletedGeneration,
        morphProgress,
        keyboardGate,
        onLayoutComplete: handleLayoutTransitionComplete,
      });
    // the sheet at either end of a boundary that rides the keyboard
    const nativeBoundarySheetHeight =
      doesShellMoveNativelyAcrossBoundary(transitionContract) &&
      isSheetFrameForTransition(
        preparedSheetFrame,
        transitionContract?.generation,
        resolveTransitionEndpointKey(transitionContract?.from),
        resolveTransitionEndpointKey(transitionContract?.to),
      )
        ? preparedSheetFrame?.totalHeight
        : undefined;
    const keyboardCarrySheetHeight = keyboardCarriesBoundary
      ? nativeBoundarySheetHeight
      : undefined;
    // a tray that grows out of its trigger has frames of its own
    const keyboardHold =
      transition?.open === "expandFromTrigger" ||
      transition?.origin === "fullScreenFooter"
        ? undefined
        : keyboardGate?.hold;
    const keyboardHoldContentHeight =
      keyboardHold !== undefined && nativeBoundarySheetHeight !== undefined
        ? preparedSheetFrame?.contentHeight
        : undefined;
    const keyboardHoldSheet = useMemo(
      () =>
        keyboardHoldContentHeight === undefined
          ? undefined
          : {
              contentHeight: keyboardHoldContentHeight,
              footerHeight,
              hasFooter,
            },
      [footerHeight, hasFooter, keyboardHoldContentHeight],
    );
    const boundaryMotionParams: TrayBoundaryMotionParams = {
      keyboardCarrySheetHeight,
      keyboardHoldSheet,
      keyboardStays,
      contentCommittedGeneration,
      presentationFullScreen,
      renderedFullScreenBackgroundScale,
      renderedFullScreenSafeAreaTop,
      visibilityProgress: progress,
      morphProgress,
      transitionStartedAt,
      transitionStartedGeneration,
      transitionLayoutStartedGeneration,
      transitionCompletedGeneration,
      transitionContract: transitionContract ?? null,
      boundaryGeometryReady,
      keyboardGate: keyboardGate ?? undefined,
      onTransitionStart: handleLayoutTransitionStart,
      onTransitionComplete: handleLayoutTransitionComplete,
    };
    // content waits on the barrier when this tray has a shell participant for the generation, the boundary morph or the native sheet layout
    const layoutStartRequired =
      isFullScreenBoundaryTransition ||
      (hasStepContentTransition && shouldUseLayoutAnimation);

    useShellLayoutPolicyLog({
      trayId,
      renderedTrayId,
      assignmentId,
      layoutEnabled,
      shouldUseLayoutAnimation,
      isFullScreenBoundaryTransition,
      fullScreen,
      frameFullScreen,
      presentationFullScreen,
      preparedSheetFrame,
      transitionContract,
    });

    const animatedStyleParams = {
      translateY,
      contentHeight,
      contentHeightSnapshot,
      hasFooter,
      surfaceOpacity,
      footerHeight,
      frameFullScreen,
      fullScreen: presentationFullScreen,
      preparedSheetFrame,
      visible,
      layoutEnabled,
      originProgress,
      originTargetContentHeight,
      originFrame,
      morphProgress,
      transitionStartedGeneration,
      transitionLayoutStartedGeneration,
      transitionCompletedGeneration,
      fullScreenBoundaryTransition:
        transitionContract?.fullScreenChanged ?? false,
      fullScreenBoundarySourceFullScreen: transitionContract?.fullScreenChanged
        ? transitionContract.from?.mode === "fullScreen"
        : undefined,
      fullScreenBoundaryTargetFullScreen: transitionContract?.fullScreenChanged
        ? transitionContract.to?.mode === "fullScreen"
        : undefined,
      transitionGeneration: transitionContract?.generation,
      transitionSourceKey: resolveTransitionEndpointKey(
        transitionContract?.from,
      ),
      transitionTargetKey: resolveTransitionEndpointKey(transitionContract?.to),
      transition,
      keyboardHold,
    };

    const layoutAnimationConfig = useMemo(
      () =>
        createTrayLayoutTransition({
          transitionGeneration: transitionContract?.generation ?? 0,
          transitionStartedAt,
          transitionStartedGeneration,
          transitionLayoutStartedGeneration,
          transitionCompletedGeneration,
          morphProgress,
          transitionGenerationValue,
          keyboardGate: keyboardGate ?? undefined,
          keyboardStays: keyboardStaysBetweenSheets,
          onConfigure: instrumentationEnabled
            ? handleLayoutTransitionConfigured
            : undefined,
          onStart: instrumentationEnabled
            ? handleLayoutTransitionStart
            : undefined,
          onComplete: handleLayoutTransitionComplete,
        }),
      [
        transitionContract?.generation,
        transitionStartedAt,
        transitionStartedGeneration,
        transitionLayoutStartedGeneration,
        transitionCompletedGeneration,
        morphProgress,
        transitionGenerationValue,
        keyboardGate,
        keyboardStaysBetweenSheets,
        handleLayoutTransitionConfigured,
        handleLayoutTransitionComplete,
        handleLayoutTransitionStart,
        instrumentationEnabled,
      ],
    );
    const followerLayoutAnimationConfig = useMemo(
      () =>
        createTrayLayoutFollowerTransition({
          transitionGeneration: transitionContract?.generation ?? 0,
          transitionStartedAt,
          transitionStartedGeneration,
          transitionLayoutStartedGeneration,
          transitionCompletedGeneration,
          keyboardGate: keyboardGate ?? undefined,
        }),
      [
        keyboardGate,
        transitionContract?.generation,
        transitionStartedAt,
        transitionStartedGeneration,
        transitionLayoutStartedGeneration,
        transitionCompletedGeneration,
      ],
    );
    const trayTransitionStart = useMemo(
      () => ({
        generation: transitionContract?.generation ?? 0,
        fullScreenChanged: transitionContract?.fullScreenChanged ?? false,
        layoutStartRequired,
        keyboardStepTransition,
        generationValue: transitionGenerationValue,
        fullScreenChangedValue,
        morphProgress,
        startedAt: transitionStartedAt,
        startedGeneration: transitionStartedGeneration,
        layoutStartedGeneration: transitionLayoutStartedGeneration,
        completedGeneration: transitionCompletedGeneration,
      }),
      [
        transitionContract,
        layoutStartRequired,
        keyboardStepTransition,
        transitionGenerationValue,
        fullScreenChangedValue,
        transitionStartedAt,
        transitionStartedGeneration,
        transitionLayoutStartedGeneration,
        transitionCompletedGeneration,
        morphProgress,
      ],
    );
    const flattenedContainerStyle = useMemo(
      () => StyleSheet.flatten(renderedContainerStyle),
      [renderedContainerStyle],
    );
    const fullScreenSurfaceStyle = useMemo(
      () =>
        flattenedContainerStyle?.backgroundColor
          ? { backgroundColor: flattenedContainerStyle.backgroundColor }
          : undefined,
      [flattenedContainerStyle],
    );
    const shellTransitionValue = useMemo<TrayShellTransitionValue>(
      () => ({
        contentMotionDirection,
        contentSlide,
        trayTransitionStart,
        layoutAnimationConfig,
        followerLayoutAnimationConfig,
      }),
      [
        contentMotionDirection,
        contentSlide,
        followerLayoutAnimationConfig,
        layoutAnimationConfig,
        trayTransitionStart,
      ],
    );

    return (
      <TrayShellTransitionContext.Provider value={shellTransitionValue}>
        <TrayContentCommitTargetContext.Provider value={contentCommitTarget}>
          <TrayDragOffsetContext.Provider value={translateY}>
            <TrayFixedFooterHeightContext.Provider value={footerHeight}>
              <TrayKeyboardBoundaryContext.Provider value={keyboardBoundary}>
              <TrayBoundaryMotionRegion
                enabled={requiresFullScreenMotion}
                params={boundaryMotionParams}
                animatedStyleParams={animatedStyleParams}
                prepared={prepared}
              >
                {(boundaryStyles, animatedStyles) => {
                  const { presentationFrameStyle, ...surfaceAnimatedStyles } =
                    animatedStyles;
                  const surfaceProps: TraySurfaceProps = {
                    ...surfaceAnimatedStyles,
                    style,
                    renderedContainerStyle,
                    renderedHeader,
                    renderedContent,
                    renderedFooter,
                    renderedFooterStyle,
                    hasFooter,
                    renderSnapshotStore,
                    renderedFullScreen: presentationFullScreen,
                    instrumentationEnabled,
                    shouldUseLayoutAnimation,
                    isFullScreenBoundaryTransition,
                    handleContentLayout,
                    handleVisibleFooterLayout,
                    handleShellLayout,
                    fullScreenSafeAreaContentStyle:
                      boundaryStyles?.fullScreenSafeAreaContentStyle,
                    originProgress,
                  };

                  return (
                    <TraySheetFrameProvider
                      presentationFrameStyle={presentationFrameStyle}
                      renderedClassName={renderedClassName}
                    >
                      <TrayVisualShellContent
                        assignmentId={assignmentId}
                        rootTrayId={rootTrayId}
                        trayIdRef={trayIdRef}
                        visible={visible}
                        interactionStateRef={interactionStateRef}
                        surfaceProps={surfaceProps}
                        morphProgress={morphProgress}
                        progress={progress}
                        renderedTrayId={renderedTrayId}
                        requiresFullScreenMotion={requiresFullScreenMotion}
                        shouldUseOriginTransition={shouldUseOriginTransition}
                        presentationFullScreen={presentationFullScreen}
                        renderedClassName={renderedClassName}
                        keyboardStickyCapable={keyboardStickyCapable}
                        fullScreenSurfaceStyle={fullScreenSurfaceStyle}
                        fullScreenSurfaceFillStyle={
                          boundaryStyles?.fullScreenSurfaceFillStyle
                        }
                        renderSnapshotOverride={renderSnapshotOverride}
                      />
                    </TraySheetFrameProvider>
                  );
                }}
              </TrayBoundaryMotionRegion>
              </TrayKeyboardBoundaryContext.Provider>
            </TrayFixedFooterHeightContext.Provider>
          </TrayDragOffsetContext.Provider>
        </TrayContentCommitTargetContext.Provider>
      </TrayShellTransitionContext.Provider>
    );
  },
  areTrayVisualShellPropsEqual,
);

TrayVisualShell.displayName = "TrayVisualShell";
