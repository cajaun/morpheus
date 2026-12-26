import { useCallback, useRef, useState } from "react";
import { useProfiledTrayEffect, useProfiledTrayLayoutEffect } from "../../telemetry/tray-layout-effect-profiler";
import { LayoutChangeEvent, PixelRatio } from "react-native";
import { useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { SCREEN_WIDTH } from "../../core/constants";
import type {
  TrayHostActionsValue,
  TrayTransitionLifecycle,
} from "../../runtime/types";
import { reportTrayTransitionPhase } from "../../runtime/transition-lifecycle-bridge";
import { createTrayMeasurementOwner } from "../../runtime/types";
import {
  clampPageIndex,
  PAGE_SPRING_CONFIG,
} from "./model";

type Params = {
  initialPage: number;
  totalPages: number;
  trayId: string | null;
  activeStepKey: string | null;
  requestPageTransition: TrayHostActionsValue["requestPageTransition"];
  transitions: TrayTransitionLifecycle;
};

export const useTrayPagesTransition = ({
  initialPage,
  totalPages,
  trayId,
  activeStepKey,
  requestPageTransition,
  transitions,
}: Params) => {
  const resolvedInitialPage = clampPageIndex(initialPage, totalPages);
  const [pageIndex, setPageIndex] = useState(resolvedInitialPage);
  const [transitionFromIndex, setTransitionFromIndex] = useState<
    number | null
  >(null);
  // a preloaded step keeps following its initial page until the first move
  const [hasMoved, setHasMoved] = useState(false);

  if (!hasMoved && pageIndex !== resolvedInitialPage) {
    setPageIndex(resolvedInitialPage);
  }

  // a shared width lets the page offset follow a viewport that resizes each frame
  const viewportWidth = useSharedValue(SCREEN_WIDTH);
  const progress = useSharedValue(resolvedInitialPage);
  const transitionTargetRef = useRef<number | null>(null);
  const transitionGenerationRef = useRef<number | null>(null);
  const viewportFrameRef = useRef<LayoutChangeEvent["nativeEvent"]["layout"] | null>(
    null,
  );
  const startedTransitionTargetRef = useRef<number | null>(null);

  useProfiledTrayLayoutEffect(
    "primitives/pages/use-tray-pages-transition#3",
    () => {
      if (!hasMoved) {
        progress.value = pageIndex;
      }
    },
    [hasMoved, pageIndex, progress],
  );

  useProfiledTrayEffect("primitives/pages/use-tray-pages-transition#1", () => {
    const nextIndex = clampPageIndex(pageIndex, totalPages);

    if (nextIndex === pageIndex) {
      return;
    }

    transitionTargetRef.current = null;
    startedTransitionTargetRef.current = null;
    const generation = transitionGenerationRef.current;
    transitionGenerationRef.current = null;

    if (generation !== null) {
      reportTrayTransitionPhase({
        lifecycle: transitions,
        generation,
        phase: "cancelled",
        source: "Tray.Pages",
        details: { reason: "page-range-changed" },
      });
    }

    setTransitionFromIndex(null);
    setPageIndex(nextIndex);
    progress.value = nextIndex;
  }, [pageIndex, progress, totalPages, transitions]);

  useProfiledTrayEffect("primitives/pages/use-tray-pages-transition#2", () => () => {
      const generation = transitionGenerationRef.current;

      if (generation !== null) {
        reportTrayTransitionPhase({
          lifecycle: transitions,
          generation,
          phase: "cancelled",
          source: "Tray.Pages",
          details: { reason: "pager-unmounted" },
        });
      }
    },
    [transitions],
  );

  const handleViewportLayout = useCallback(
    (event: LayoutChangeEvent) => {
      // viewport measurement follows the rendered tray presentation
      const nextWidth = PixelRatio.roundToNearestPixel(
        event.nativeEvent.layout.width || SCREEN_WIDTH,
      );
      viewportFrameRef.current = event.nativeEvent.layout;
      viewportWidth.value = nextWidth;
    },
    [viewportWidth],
  );

  const setPage = useCallback(
    (nextIndex: number) => {
      const resolvedIndex = clampPageIndex(nextIndex, totalPages);

      if (resolvedIndex === pageIndex || transitionFromIndex !== null) {
        return;
      }

      if (trayId && activeStepKey) {
        const generation = requestPageTransition(
          trayId,
          activeStepKey,
          pageIndex,
          resolvedIndex,
        );

        transitionGenerationRef.current = generation;

        if (generation !== null) {
          const transition = transitions.get(generation)?.contract;

          reportTrayTransitionPhase({
            lifecycle: transitions,
            generation,
            phase: "prepared",
            source: "Tray.Pages",
            details: {
              fromPageIndex: pageIndex,
              toPageIndex: resolvedIndex,
            },
          });

          if (transition?.from && viewportFrameRef.current) {
            transitions.captureGeometry(generation, "source", {
              owner: createTrayMeasurementOwner({
                rootTrayId: trayId,
                endpoint: transition.from,
                generation,
              }),
              capturedAt: performance.now(),
              bodyFrame: viewportFrameRef.current,
            });
          }
        }
      }

      transitionTargetRef.current = resolvedIndex;
      setHasMoved(true);
      setTransitionFromIndex(pageIndex);
      setPageIndex(resolvedIndex);
    },
    [
      activeStepKey,
      pageIndex,
      requestPageTransition,
      totalPages,
      transitionFromIndex,
      transitions,
      trayId,
    ],
  );

  const handlePageTransitionComplete = useCallback(
    (targetIndex: number) => {
      if (transitionTargetRef.current !== targetIndex) {
        return;
      }

      transitionTargetRef.current = null;
      startedTransitionTargetRef.current = null;
      setTransitionFromIndex(null);
      const generation = transitionGenerationRef.current;
      transitionGenerationRef.current = null;

      if (generation !== null) {
        reportTrayTransitionPhase({
          lifecycle: transitions,
          generation,
          phase: "completed",
          source: "Tray.Pages",
          details: { pageIndex: targetIndex },
        });
      }
    },
    [transitions],
  );

  useProfiledTrayLayoutEffect("useTrayPagesTransition.markTransitionCommitted", () => {
    if (
      transitionFromIndex === null ||
      transitionTargetRef.current !== pageIndex ||
      startedTransitionTargetRef.current === pageIndex
    ) {
      return;
    }

    startedTransitionTargetRef.current = pageIndex;
    const generation = transitionGenerationRef.current;

    if (generation !== null) {
      const transition = transitions.get(generation)?.contract;

      reportTrayTransitionPhase({
        lifecycle: transitions,
        generation,
        phase: "committed",
        source: "Tray.Pages",
        details: { pageIndex },
      });
      if (transition?.to && viewportFrameRef.current && trayId) {
        transitions.captureGeometry(generation, "target", {
          owner: createTrayMeasurementOwner({
            rootTrayId: trayId,
            endpoint: transition.to,
            generation,
          }),
          capturedAt: performance.now(),
          bodyFrame: viewportFrameRef.current,
        });
      }
      reportTrayTransitionPhase({
        lifecycle: transitions,
        generation,
        phase: "layoutStarted",
        source: "Tray.Pages",
        details: { pageIndex },
      });
    }

    progress.value = withSpring(
      pageIndex,
      PAGE_SPRING_CONFIG,
      (finished) => {
        if (finished) {
          progress.value = pageIndex;
          scheduleOnRN(handlePageTransitionComplete, pageIndex);
        }
      },
    );
  }, [
    handlePageTransitionComplete,
    pageIndex,
    progress,
    transitions,
    trayId,
    transitionFromIndex,
  ]);

  const nextPage = useCallback(() => {
    setPage(pageIndex + 1);
  }, [pageIndex, setPage]);

  const backPage = useCallback(() => {
    setPage(pageIndex - 1);
  }, [pageIndex, setPage]);

  return {
    pageIndex,
    transitionFromIndex,
    viewportWidth,
    progress,
    handleViewportLayout,
    setPage,
    nextPage,
    backPage,
  };
};
