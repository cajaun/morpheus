import React, { useCallback, useMemo, useRef } from "react";
import { StyleSheet } from "react-native";
import { TrayContentCommitTargetContext } from "../tray-content-commit";
import { isTrayInstrumentationEnabled } from "../../telemetry/config";
import { resolveKeyboardSheetTransitionIntent } from "../input/keyboard-transition";
import { resolveTransitionEndpointKey } from "../controller/tray-sheet-frame";
import {
  TrayDragOffsetContext,
  TrayFixedFooterHeightContext,
  TrayKeyboardBoundaryContext,
  TrayKeyboardGateContext,
  TrayShellTransitionContext,
  TraySheetFrameProvider,
} from "./contexts";
import {
  areTrayVisualShellPropsEqual,
  type TrayVisualShellProps,
  type TrayBoundaryMotionParams,
  type TraySurfaceProps,
} from "./props";
import { TrayBoundaryMotionRegion } from "./boundary-motion-region";
import { TrayVisualShellContent } from "./shell-content";
import { useShellBoundary } from "./use-shell-boundary";
import { useShellTransitionValue } from "./use-shell-transition-value";
import { useShellContentCommitTarget } from "./use-shell-content-commit-target";
import { useShellLayoutPolicyLog } from "./use-shell-layout-policy-log";

// native layout events arrive after the commit that rendered them so call the latest handler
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
      renderedHeader,
      renderedFooter,
      renderedContent,
      renderedTrayId,
      renderedFullScreen: presentationFullScreen,
      renderedFullScreenBackgroundScale = 1,
      frameFullScreen,
      renderedFullScreenSafeAreaTop = false,
      renderedContainerStyle,
      renderedClassName,
      renderedFooterStyle,
    } = state;
    const {
      handleContentLayout: latestHandleContentLayout,
      handleVisibleFooterLayout: latestHandleVisibleFooterLayout,
      handleShellLayout: latestHandleShellLayout,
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
    // boundary participants mount from the first render because a fullscreen parent can open this tray
    const requiresFullScreenMotion =
      fullScreenMotionCapable ||
      fullScreen ||
      presentationFullScreen ||
      frameFullScreen ||
      transition?.open === "expandFromTrigger" ||
      transitionContract?.fullScreenChanged === true ||
      transitionContract?.from?.mode === "fullScreen" ||
      transitionContract?.to?.mode === "fullScreen";

    const {
      boundaryGeometryReady,
      keyboardBoundary,
      keyboardStays,
      keyboardCarrySheetHeight,
      keyboardHold,
      keyboardHoldSheet,
    } = useShellBoundary({
      transition,
      transitionContract,
      preparedSheetFrame,
      presentationFullScreen,
      footerHeight,
      hasFooter,
      keyboardGate,
    });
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
    // content waits on the barrier when this tray has a shell participant for the generation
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

    const shellTransitionValue = useShellTransitionValue({
      shared,
      handlers,
      transitionContract,
      keyboardGate,
      keyboardStaysBetweenSheets,
      keyboardStepTransition,
      layoutStartRequired,
      instrumentationEnabled,
    });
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
