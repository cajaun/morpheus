import React, { useCallback, useMemo, useRef, useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { TRAY_SYNC_CONTENT_MEASUREMENT_ENABLED } from "../../telemetry/config";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { resolveMaxSheetHeight } from "../max-sheet-height";
import { measureTrayNode } from "../measure-node";
import { TrayFixedFooterHeightContext } from "./contexts";
import { TrayKeyboardSheetContext } from "./keyboard-fit";
import { TrayStepFooterMetricsContext } from "../step-footer";
import { TrayContentCommitTargetContext } from "../tray-content-commit";
import { type TraySheetSurfaceProps } from "./props";
import { useProfiledTrayLayoutEffect } from "../../telemetry/tray-layout-effect-profiler";

// content height reports of the sheet, including the step footer reserve and the unchanged-height path
export const useSheetContentMeasurement = ({
  handleContentLayout,
  renderedContent,
  renderedFullScreen,
  renderSnapshotStore,
}: Pick<
  TraySheetSurfaceProps,
  | "handleContentLayout"
  | "renderedContent"
  | "renderedFullScreen"
  | "renderSnapshotStore"
>) => {
  const contentMeasureRef = useRef<React.ComponentRef<typeof View>>(null);
  const contentOriginRef = useRef({ x: 0, y: 0 });
  // last content height native layout reported, a step at this height gets no onLayout and no layout transition
  const laidOutContentHeightRef = useRef<number | null>(null);
  // the sheet height that layout produced, content and step footer together within the sheet's limit
  const laidOutSheetHeightRef = useRef<number | null>(null);
  const handleContentLayoutRef = useRef(handleContentLayout);
  handleContentLayoutRef.current = handleContentLayout;
  // the sheet reports the step footer's height with the content height, fullscreen steps reserve it with a spacer
  const stepFooterMetrics = React.useContext(TrayStepFooterMetricsContext);
  const stepFooterMetricsRef = useRef(stepFooterMetrics);
  stepFooterMetricsRef.current = stepFooterMetrics;
  const renderedFullScreenRef = useRef(renderedFullScreen);
  renderedFullScreenRef.current = renderedFullScreen;
  const resolveStepFooterReserve = useCallback(
    () =>
      stepFooterMetricsRef.current && !renderedFullScreenRef.current
        ? stepFooterMetricsRef.current.heightRef.current
        : 0,
    [],
  );
  // a tray at its height limit bounds its content so scroll views inside shrink to fit, null until content first passes the limit
  const { top: safeAreaTop } = useSafeAreaInsets();
  const maxSheetHeight = resolveMaxSheetHeight(safeAreaTop);
  const fixedFooterHeight = React.useContext(TrayFixedFooterHeightContext);
  const keyboardSheet = React.useContext(TrayKeyboardSheetContext);
  // the sheet height last reported, kept while the keyboard covers part of the sheet and its content only got shorter
  const reportedSheetHeightRef = useRef(0);
  const heldRef = useRef(false);
  // a step change always resizes, so its first layout is never held
  const committedGenerationRef = useRef(0);
  const enteringStepRef = useRef(false);
  const [contentLimit, setContentLimit] = useState<number | null>(null);
  const contentLimitRef = useRef(contentLimit);
  const limitSheetHeight = useCallback(
    (height: number) =>
      renderedFullScreenRef.current
        ? height
        : Math.min(height, maxSheetHeight - (fixedFooterHeight?.value ?? 0)),
    [fixedFooterHeight, maxSheetHeight],
  );
  const updateContentLimit = useCallback(
    (nativeHeight: number, reserve: number) => {
      if (renderedFullScreenRef.current) {
        return;
      }

      const limit = Math.max(
        0,
        maxSheetHeight - (fixedFooterHeight?.value ?? 0) - reserve,
      );

      if (
        (contentLimitRef.current !== null || nativeHeight > limit + 0.5) &&
        contentLimitRef.current !== limit
      ) {
        contentLimitRef.current = limit;
        setContentLimit(limit);
      }
    },
    [fixedFooterHeight, maxSheetHeight],
  );
  const measuredContentStyle = useMemo(
    () =>
      renderedFullScreen
        ? { flex: 1 }
        : contentLimit !== null
          ? { maxHeight: contentLimit }
          : undefined,
    [contentLimit, renderedFullScreen],
  );
  const reportContentHeight = useCallback(
    (x: number, y: number, width: number, nativeHeight: number) => {
      const reserve = resolveStepFooterReserve();

      updateContentLimit(nativeHeight, reserve);

      const sheetHeight = limitSheetHeight(nativeHeight + reserve);

      if (
        !enteringStepRef.current &&
        !renderedFullScreenRef.current &&
        sheetHeight < reportedSheetHeightRef.current - 0.5 &&
        keyboardSheet?.holdsHeight()
      ) {
        heldRef.current = true;
        return;
      }

      heldRef.current = false;
      reportedSheetHeightRef.current = sheetHeight;
      handleContentLayoutRef.current({
        nativeEvent: {
          layout: { x, y, width, height: nativeHeight + reserve },
        },
      } as LayoutChangeEvent);
    },
    [
      keyboardSheet,
      limitSheetHeight,
      resolveStepFooterReserve,
      updateContentLimit,
    ],
  );
  const handleMeasuredContentLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { x, y, width, height } = event.nativeEvent.layout;

      contentOriginRef.current = { x, y };
      laidOutContentHeightRef.current = height;
      reportContentHeight(x, y, width, height);
      enteringStepRef.current = false;
      // a held sheet keeps the height it had
      laidOutSheetHeightRef.current = reportedSheetHeightRef.current;
    },
    [reportContentHeight],
  );
  // measure committed content in the layout effect so the target height applies before the frame, the later onLayout deduplicates by signature
  const commitTarget = React.useContext(TrayContentCommitTargetContext);
  const commitTargetRef = useRef(commitTarget);
  commitTargetRef.current = commitTarget;
  const measureCommittedContent = useCallback(
    (generation?: number) => {
      const target = commitTargetRef.current;
      const committedGeneration =
        generation ?? target?.shellGenerationRef.current ?? 0;

      if (target) {
        // record which transition's content is mounted, raw node content uses the shell's generation
        target.committedGeneration.value = committedGeneration;
      }

      const node = contentMeasureRef.current;

      if (committedGenerationRef.current !== committedGeneration) {
        committedGenerationRef.current = committedGeneration;
        // a new step at the last one's content height gets no layout, so it has nothing to wait for
        measureTrayNode(node, (_x, _y, _width, height) => {
          enteringStepRef.current =
            laidOutContentHeightRef.current === null ||
            Math.abs(height - laidOutContentHeightRef.current) >= 0.5;
        });
      }

      // an unchanged sheet height means the sheet's native layout changes nothing, so no layout transition runs, two steps at the height limit land here whatever their content and footers measure
      const commitWithoutResize = target?.commitWithoutResizeRef?.current;
      const previousHeight = laidOutContentHeightRef.current;

      if (
        commitWithoutResize &&
        committedGeneration > 0 &&
        previousHeight !== null
      ) {
        measureTrayNode(node, (_x, _y, width, height) => {
          if (!Number.isFinite(height)) {
            return;
          }

          const contentUnchanged = Math.abs(height - previousHeight) < 0.5;
          const sheetUnchanged =
            laidOutSheetHeightRef.current !== null &&
            Math.abs(
              limitSheetHeight(height + resolveStepFooterReserve()) -
                laidOutSheetHeightRef.current,
            ) < 0.5;

          if (!contentUnchanged && !sheetUnchanged) {
            return;
          }

          // report the height the missing onLayout would have, the close travel and height cache depend on it
          const { x, y } = contentOriginRef.current;
          reportContentHeight(x, y, width, height);

          // an unchanged content height with a different footer still resizes the sheet
          if (sheetUnchanged) {
            commitWithoutResize(committedGeneration);
          }
        });
      }

      if (!TRAY_SYNC_CONTENT_MEASUREMENT_ENABLED) {
        return;
      }

      measureTrayNode(node, (_x, _y, width, height) => {
        if (
          !Number.isFinite(width) ||
          !Number.isFinite(height) ||
          height <= 1
        ) {
          return;
        }

        const { x, y } = contentOriginRef.current;

        reportContentHeight(x, y, width, height);
      });
    },
    [limitSheetHeight, reportContentHeight, resolveStepFooterReserve],
  );

  // re-report the content height when the step footer resizes without a step change
  useProfiledTrayLayoutEffect("core/visual-view/use-sheet-content-measurement#1", () => {
    if (!stepFooterMetrics) {
      return;
    }

    stepFooterMetrics.remeasureContentRef.current = () => {
      measureTrayNode(contentMeasureRef.current, (_x, _y, width, height) => {
        if (Number.isFinite(height) && height > 1) {
          const { x, y } = contentOriginRef.current;

          reportContentHeight(x, y, width, height);
          laidOutSheetHeightRef.current = reportedSheetHeightRef.current;
        }
      });
    };

    return () => {
      stepFooterMetrics.remeasureContentRef.current = null;
    };
  }, [reportContentHeight, stepFooterMetrics]);

  useProfiledTrayLayoutEffect("core/visual-view/use-sheet-content-measurement#3", () => {
    if (!keyboardSheet) {
      return;
    }

    keyboardSheet.remeasureRef.current = () => {
      if (!heldRef.current) {
        return;
      }

      measureTrayNode(contentMeasureRef.current, (_x, _y, width, height) => {
        if (Number.isFinite(height) && height > 1) {
          const { x, y } = contentOriginRef.current;

          reportContentHeight(x, y, width, height);
          laidOutSheetHeightRef.current = reportedSheetHeightRef.current;
        }
      });
    };

    return () => {
      keyboardSheet.remeasureRef.current = null;
    };
  }, [keyboardSheet, reportContentHeight]);

  const fallbackStepFooterHeight = useSharedValue(0);
  const stepFooterHeight =
    stepFooterMetrics?.height ?? fallbackStepFooterHeight;
  const stepFooterSpacerStyle = useAnimatedStyle(
    () => ({
      height: renderedFullScreen ? stepFooterHeight.value : 0,
    }),
    [renderedFullScreen, stepFooterHeight],
  );

  // raw-node mode swaps content through props
  useProfiledTrayLayoutEffect("core/visual-view/use-sheet-content-measurement#2", () => {
    if (!renderSnapshotStore && renderedContent != null) {
      measureCommittedContent();
    }
  }, [measureCommittedContent, renderSnapshotStore, renderedContent]);

  return {
    contentMeasureRef,
    handleMeasuredContentLayout,
    measureCommittedContent,
    measuredContentStyle,
    stepFooterMetrics,
    stepFooterSpacerStyle,
  };
};
