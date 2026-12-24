import React, { useMemo, useRef } from "react";
import { splitFooterBackdrop } from "../footer-backdrop";
import { TrayFixedFooterBacking } from "../footer-backing";
import { TrayStepFooterBacking } from "../step-footer";
import { useProfiledTrayLayoutEffect } from "../../telemetry/tray-layout-effect-profiler";
import Animated, { useSharedValue } from "react-native-reanimated";
import { styles as trayStyles } from "../animation/tray-styles";
import { TrayOriginProgressProvider } from "../tray-origin-progress";
import { TrayFooterWidthProvider } from "../tray-footer-width";
import {
  TrayStepFooterFrameStyleContext,
  TrayStepFooterMetricsContext,
  TrayStepFooterRegionContext,
  type TrayStepFooterMetrics,
} from "../step-footer";
import { TrayFooterInteractionContext } from "./contexts";
import { localStyles } from "./styles";
import { areTraySurfacePropsEqual, type TraySurfaceProps } from "./props";
import { TrayRenderedNode, TraySnapshotRegion } from "./snapshot-region";
import { TrayFooterKeyboardRegion } from "./keyboard-sticky-region";
import {
  TrayKeyboardFitFooterBacking,
  TrayKeyboardFitSheet,
} from "./keyboard-fit";
import { TrayStepTransitionProviders, TraySheetSurface } from "./sheet-surface";

export const TrayFooterSurface = React.memo(
  ({
    hasFooter,
    onLayout,
    style,
    children,
  }: {
    hasFooter: boolean;
    onLayout: TraySurfaceProps["handleVisibleFooterLayout"];
    style: React.ComponentProps<typeof Animated.View>["style"];
    children: React.ReactNode;
  }) => {
    const interaction = React.useContext(TrayFooterInteractionContext)!;

    return (
      <Animated.View
        onLayout={onLayout}
        style={style}
        pointerEvents={
          hasFooter && interaction.interactive && interaction.isSurfaceReady
            ? "auto"
            : "none"
        }
      >
        {children}
      </Animated.View>
    );
  },
);

TrayFooterSurface.displayName = "TrayFooterSurface";

export const TraySurface = React.memo(
  ({
    hasFooter,
    style,
    renderedContainerStyle,
    renderedHeader,
    renderedContent,
    renderedFooter,
    renderedFooterStyle,
    renderSnapshotStore,
    renderedFullScreen,
    instrumentationEnabled,
    shouldUseLayoutAnimation,
    isFullScreenBoundaryTransition,
    handleContentLayout,
    handleVisibleFooterLayout,
    handleShellLayout,
    footerSpacerStyle,
    contentBoundarySourceStyle,
    contentBoundarySourceViewportStyle,
    contentFrameStyle,
    contentPaddingStyle,
    contentRevealStyle,
    contentViewportStyle,
    headerFrameStyle,
    trayLayoutStyle,
    footerContainerStyle,
    stepFooterContainerStyle,
    footerBackingFrameStyle,
    footerBackingFadeStyle,
    stepFooterBackingFrameStyle,
    dragStyle,
    surfaceVisibilityStyle,
    originSurfaceVisibilityStyle,
    footerVisibilityStyle,
    footerContentFrameStyle,
    footerContentWidth,
    fullScreenSafeAreaContentStyle,
    originProgress,
  }: TraySurfaceProps) => {
    // region elements are stable slots whose own subscriptions update step payloads
    const surfaceContainerStyle = renderedContainerStyle;
    const { backdropColor: footerBackdropColor, style: surfaceFooterStyle } =
      useMemo(
        () => splitFooterBackdrop(renderedFooterStyle),
        [renderedFooterStyle],
      );
    const surfaceHeader = renderedHeader;
    const surfaceContent = renderedContent;
    const surfaceFooter = renderedFooter;
    // per-step footer layers of trays that place Tray.Footer inside steps
    const stepFooterRegion = React.useContext(TrayStepFooterRegionContext);
    const footerInteraction = React.useContext(TrayFooterInteractionContext);
    const stepFooterHeight = useSharedValue(0);
    const stepFooterHeightRef = useRef(0);
    const remeasureContentRef = useRef<(() => void) | null>(null);
    const stepFooterMetrics = useMemo<TrayStepFooterMetrics | null>(
      () =>
        stepFooterRegion
          ? {
              heightRef: stepFooterHeightRef,
              height: stepFooterHeight,
              remeasureContentRef,
            }
          : null,
      [stepFooterHeight, stepFooterRegion],
    );
    const stepFooterInteractive =
      footerInteraction?.interactive === true &&
      footerInteraction.isSurfaceReady;
    // rendered before the sheet so the new footer measures first, its fixed frame keeps a leaving footer in place while it fades
    const stepFooterLayer = useMemo(
      () =>
        stepFooterRegion ? (
          <Animated.View
            style={[
              localStyles.stepFooterLayer,
              stepFooterContainerStyle,
              dragStyle,
              surfaceVisibilityStyle,
            ]}
            pointerEvents={stepFooterInteractive ? "box-none" : "none"}
          >
            <TrayOriginProgressProvider value={originProgress}>
              <TrayFooterWidthProvider value={footerContentWidth}>
                <TrayStepTransitionProviders>
                  {stepFooterRegion}
                </TrayStepTransitionProviders>
              </TrayFooterWidthProvider>
            </TrayOriginProgressProvider>
          </Animated.View>
        ) : null,
      [
        dragStyle,
        footerContentWidth,
        originProgress,
        stepFooterContainerStyle,
        stepFooterInteractive,
        stepFooterRegion,
        surfaceVisibilityStyle,
      ],
    );

    useProfiledTrayLayoutEffect(
      "TraySurface.syncFooterFlag",
      () => {
        hasFooter.value = surfaceFooter != null;
      },
      [hasFooter, surfaceFooter],
    );

    // fixed footers stay outside the layout-animated shell and follow the morph clock across a fullscreen boundary
    const footerLayer = useMemo(
      () => (
        <TrayFooterSurface
          hasFooter={Boolean(surfaceFooter)}
          onLayout={handleVisibleFooterLayout}
          style={[
            trayStyles.footer,
            dragStyle,
            surfaceFooterStyle,
            footerContainerStyle,
            footerVisibilityStyle,
          ]}
        >
          <Animated.View style={footerContentFrameStyle}>
            <TrayOriginProgressProvider value={originProgress}>
              <TrayFooterWidthProvider value={footerContentWidth}>
                {renderSnapshotStore ? (
                  <TraySnapshotRegion
                    store={renderSnapshotStore}
                    region="footer"
                  />
                ) : (
                  <TrayRenderedNode node={surfaceFooter ?? null} />
                )}
              </TrayFooterWidthProvider>
            </TrayOriginProgressProvider>
          </Animated.View>
        </TrayFooterSurface>
      ),
      [
        dragStyle,
        footerContainerStyle,
        footerContentFrameStyle,
        footerContentWidth,
        footerVisibilityStyle,
        handleVisibleFooterLayout,
        originProgress,
        renderSnapshotStore,
        surfaceFooter,
        surfaceFooterStyle,
      ],
    );

    // the footers' backings, drawn inside the sheet so its one rounded edge draws the corners
    const footerBacking = useMemo(
      () =>
        stepFooterRegion || (surfaceFooter && footerBackdropColor != null) ? (
          <TrayKeyboardFitFooterBacking>
            <TrayFooterKeyboardRegion>
              {stepFooterRegion ? (
                <TrayStepFooterBacking frameStyle={stepFooterBackingFrameStyle} />
              ) : null}
              {surfaceFooter ? (
                <TrayFixedFooterBacking
                  color={footerBackdropColor}
                  frameStyle={footerBackingFrameStyle}
                  fadeStyle={footerBackingFadeStyle}
                />
              ) : null}
            </TrayFooterKeyboardRegion>
          </TrayKeyboardFitFooterBacking>
        ) : null,
      [
        footerBackdropColor,
        footerBackingFadeStyle,
        footerBackingFrameStyle,
        stepFooterBackingFrameStyle,
        stepFooterRegion,
        surfaceFooter,
      ],
    );

    return (
      <TrayStepFooterMetricsContext.Provider value={stepFooterMetrics}>
        {/* the pinned and the in-content footer share the sheet's footer grid */}
        <TrayStepFooterFrameStyleContext.Provider
          value={footerContentFrameStyle}
        >
          {stepFooterLayer ? (
            <TrayFooterKeyboardRegion raised>
              {stepFooterLayer}
            </TrayFooterKeyboardRegion>
          ) : null}
          <TrayKeyboardFitSheet>
            <TraySheetSurface
              style={style}
              renderedContainerStyle={surfaceContainerStyle}
              renderedHeader={renderSnapshotStore ? null : surfaceHeader}
              renderedContent={renderSnapshotStore ? null : surfaceContent}
              renderSnapshotStore={renderSnapshotStore}
              renderedFullScreen={renderedFullScreen}
              instrumentationEnabled={instrumentationEnabled}
              shouldUseLayoutAnimation={shouldUseLayoutAnimation}
              isFullScreenBoundaryTransition={isFullScreenBoundaryTransition}
              handleContentLayout={handleContentLayout}
              handleShellLayout={handleShellLayout}
              footerSpacerStyle={footerSpacerStyle}
              contentBoundarySourceStyle={contentBoundarySourceStyle}
              contentBoundarySourceViewportStyle={
                contentBoundarySourceViewportStyle
              }
              contentFrameStyle={contentFrameStyle}
              contentPaddingStyle={contentPaddingStyle}
              contentRevealStyle={contentRevealStyle}
              contentViewportStyle={contentViewportStyle}
              headerFrameStyle={headerFrameStyle}
              trayLayoutStyle={trayLayoutStyle}
              dragStyle={dragStyle}
              surfaceVisibilityStyle={surfaceVisibilityStyle}
              originSurfaceVisibilityStyle={originSurfaceVisibilityStyle}
              fullScreenSafeAreaContentStyle={fullScreenSafeAreaContentStyle}
              hasHeader={surfaceHeader != null}
              footerBacking={footerBacking}
            />
          </TrayKeyboardFitSheet>
          <TrayFooterKeyboardRegion>{footerLayer}</TrayFooterKeyboardRegion>
        </TrayStepFooterFrameStyleContext.Provider>
      </TrayStepFooterMetricsContext.Provider>
    );
  },
  areTraySurfacePropsEqual,
);

TraySurface.displayName = "TraySurface";
