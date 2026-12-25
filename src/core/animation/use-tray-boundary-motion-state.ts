import { useRef } from "react";
import { useProfiledTrayLayoutEffect } from "../../telemetry/tray-layout-effect-profiler";
import {
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  runOnUI,
  type SharedValue,
} from "react-native-reanimated";
import { describeTrayTransition } from "../diagnostics/tray-transition-diagnostics";
import { isTrayDebugLoggingEnabled, log, logWorklet } from "../logger";
import type { TrayTransitionContract } from "../../runtime/types";
import type { TrayKeyboardGate } from "../transition-start";
import {
  useBoundaryClockStart,
  type TrayKeyboardHoldSheet,
} from "./use-boundary-clock-start";
import { resolveTrayKeyboardHeldTop } from "./with-tray-keyboard-hold";

type Params = {
  presentationFullScreen: boolean;
  renderedFullScreenBackgroundScale: number;
  renderedFullScreenSafeAreaTop: boolean;
  safeAreaTopInset: number;
  visibilityProgress: SharedValue<number>;
  morphProgress: SharedValue<number>;
  backgroundScale: SharedValue<number>;
  transitionStartedAt: SharedValue<number>;
  transitionStartedGeneration: SharedValue<number>;
  transitionLayoutStartedGeneration: SharedValue<number>;
  transitionCompletedGeneration: SharedValue<number>;
  transitionContract: TrayTransitionContract | null;
  boundaryGeometryReady?: boolean;
  // generation of the mounted step content, see tray-content-commit
  contentCommittedGeneration?: SharedValue<number>;
  keyboardGate?: TrayKeyboardGate;
  // set when the shell rides the keyboard across the boundary
  keyboardCarrySheetHeight?: number;
  keyboardHoldSheet?: TrayKeyboardHoldSheet;
  // the keyboard is up at both ends of the boundary
  keyboardStays?: boolean;
  onTransitionStart?: (
    startedAt: number,
    transitionGeneration: number,
  ) => void;
  onTransitionComplete?: (
    finishedAt: number,
    transitionGeneration: number,
  ) => void;
};

// fullscreen-to-sheet step changes wait for the target content commit because their height is known a commit early, other changes would wait forever
export const shouldBoundaryWaitForContentCommit = (
  contract: TrayTransitionContract | null | undefined,
) =>
  contract?.fullScreenChanged === true &&
  contract.stepChanged === true &&
  contract.to?.mode === "sheet";

// boundary geometry derives from shell morph progress instead of a second transition system
export const useTrayBoundaryMotionState = ({
  presentationFullScreen,
  renderedFullScreenBackgroundScale,
  renderedFullScreenSafeAreaTop,
  safeAreaTopInset,
  visibilityProgress,
  morphProgress,
  backgroundScale,
  transitionStartedAt,
  transitionStartedGeneration,
  transitionLayoutStartedGeneration,
  transitionCompletedGeneration,
  transitionContract,
  boundaryGeometryReady = true,
  contentCommittedGeneration,
  keyboardGate,
  keyboardCarrySheetHeight,
  keyboardHoldSheet,
  keyboardStays,
  onTransitionStart,
  onTransitionComplete,
}: Params) => {
  const targetBackgroundScale = presentationFullScreen
    ? renderedFullScreenBackgroundScale
    : 1;
  const targetSafeAreaTop =
    presentationFullScreen && renderedFullScreenSafeAreaTop
      ? safeAreaTopInset
      : 0;

  const sourceBackgroundScale = useSharedValue(targetBackgroundScale);
  const destinationBackgroundScale = useSharedValue(targetBackgroundScale);
  const currentBackgroundScale = useSharedValue(targetBackgroundScale);
  const sourceSafeAreaTop = useSharedValue(targetSafeAreaTop);
  const destinationSafeAreaTop = useSharedValue(targetSafeAreaTop);
  const currentSafeAreaTop = useSharedValue(targetSafeAreaTop);
  const boundaryActive = useSharedValue(false);
  // the boundary the source and destination values above belong to
  const boundaryGeneration = useSharedValue(0);
  const morphStartedGeneration = useSharedValue(0);
  const surfaceFillOpacity = useSharedValue(
    presentationFullScreen ? 1 : 0,
  );
  const previousModeRef = useRef(presentationFullScreen);
  const didInitializeBoundaryRef = useRef(false);
  // the settled values last written outside a boundary, a sheet step change that keeps them skips the UI-thread writes
  const settledBoundaryRef = useRef<{
    backgroundScale: number;
    safeAreaTop: number;
    fullScreen: boolean;
  } | null>(null);

  useProfiledTrayLayoutEffect("useTrayBoundaryMotionState.transitionBoundary", () => {
    const isInitialCommit = !didInitializeBoundaryRef.current;
    didInitializeBoundaryRef.current = true;
    const modeChanged =
      previousModeRef.current !== presentationFullScreen;
    const hasBoundaryContract =
      transitionContract?.fullScreenChanged === true;
    const isBoundaryTransition = modeChanged && hasBoundaryContract;

    const waitingForSheetGeometry =
      isBoundaryTransition &&
      transitionContract?.to?.mode === "sheet" &&
      !boundaryGeometryReady;

    if (waitingForSheetGeometry) {
      // the previous mode stays latched until the target sheet owns a valid frame, which keeps the clock start contract
      if (isTrayDebugLoggingEnabled()) {
        log("BOUNDARY CONFIG WAITING FOR SHEET GEOMETRY", {
          boundaryGeometryReady,
          transition: describeTrayTransition(transitionContract),
        });
      }
      return;
    }

    previousModeRef.current = presentationFullScreen;

    if (isTrayDebugLoggingEnabled()) {
      log("BOUNDARY CONFIG", {
        modeChanged,
        hasBoundaryContract,
        boundaryActive: boundaryActive.value,
        currentBackgroundScale: currentBackgroundScale.value,
        morphProgress: morphProgress.value,
        transitionStartedAt: transitionStartedAt.value,
        transitionStartedGeneration: transitionStartedGeneration.value,
        transitionLayoutStartedGeneration:
          transitionLayoutStartedGeneration.value,
        transitionCompletedGeneration: transitionCompletedGeneration.value,
        presentationFullScreen,
        targetBackgroundScale,
        targetSafeAreaTop,
        transition: describeTrayTransition(transitionContract),
      });
    }

    if (isBoundaryTransition) {
      settledBoundaryRef.current = null;
      // capture the live source frame and publish the boundary setup together on the UI runtime, a JS read can block on an in-flight boundary reaction
      runOnUI(
        (
          nextBackgroundScale: number,
          nextSafeAreaTop: number,
          enteringFullScreen: boolean,
          generation: number,
        ) => {
          "worklet";

          // an unfinished boundary turns around, its progress was already mirrored when the new step was prepared, so this one starts at the end the old one was heading for and holds the frame on screen
          const reverses = boundaryActive.value;

          sourceBackgroundScale.value = reverses
            ? destinationBackgroundScale.value
            : currentBackgroundScale.value;
          destinationBackgroundScale.value = nextBackgroundScale;
          sourceSafeAreaTop.value = reverses
            ? destinationSafeAreaTop.value
            : currentSafeAreaTop.value;
          destinationSafeAreaTop.value = nextSafeAreaTop;
          boundaryGeneration.value = generation;
          boundaryActive.value = true;
          morphStartedGeneration.value = 0;
          // writing the value it has still stops an animation on it
          morphProgress.value =
            reverses && morphProgress.value < 1 ? morphProgress.value : 0;

          if (!enteringFullScreen) {
            // rounded sheet corners reveal the app behind the surface before the shell leaves the viewport
            surfaceFillOpacity.value = 0;
          }
        },
      )(
        targetBackgroundScale,
        targetSafeAreaTop,
        presentationFullScreen,
        transitionContract.generation,
      );

      return;
    }

    if (!hasBoundaryContract) {
      // useSharedValue already holds these values on the first commit, so skip the UI-thread writes
      if (isInitialCommit && !modeChanged) {
        settledBoundaryRef.current = {
          backgroundScale: targetBackgroundScale,
          safeAreaTop: targetSafeAreaTop,
          fullScreen: presentationFullScreen,
        };
        return;
      }

      const settled = settledBoundaryRef.current;

      // each JS write to a shared value costs a UI-thread hop, a step change that keeps the settled values writes nothing
      if (
        settled !== null &&
        settled.backgroundScale === targetBackgroundScale &&
        settled.safeAreaTop === targetSafeAreaTop &&
        settled.fullScreen === presentationFullScreen
      ) {
        return;
      }

      settledBoundaryRef.current = {
        backgroundScale: targetBackgroundScale,
        safeAreaTop: targetSafeAreaTop,
        fullScreen: presentationFullScreen,
      };
      sourceBackgroundScale.value = targetBackgroundScale;
      destinationBackgroundScale.value = targetBackgroundScale;
      currentBackgroundScale.value = targetBackgroundScale;
      sourceSafeAreaTop.value = targetSafeAreaTop;
      destinationSafeAreaTop.value = targetSafeAreaTop;
      currentSafeAreaTop.value = targetSafeAreaTop;
      boundaryActive.value = false;
      surfaceFillOpacity.value = presentationFullScreen ? 1 : 0;
    }
  }, [
    boundaryActive,
    boundaryGeneration,
    currentBackgroundScale,
    currentSafeAreaTop,
    destinationBackgroundScale,
    destinationSafeAreaTop,
    morphProgress,
    morphStartedGeneration,
    onTransitionComplete,
    onTransitionStart,
    presentationFullScreen,
    renderedFullScreenBackgroundScale,
    renderedFullScreenSafeAreaTop,
    safeAreaTopInset,
    sourceBackgroundScale,
    sourceSafeAreaTop,
    surfaceFillOpacity,
    targetBackgroundScale,
    targetSafeAreaTop,
    transitionCompletedGeneration,
    transitionContract,
    transitionContract?.fullScreenChanged,
    transitionContract?.generation,
    boundaryGeometryReady,
    transitionLayoutStartedGeneration,
    transitionStartedAt,
    transitionStartedGeneration,
  ]);

  const transitionGeneration = transitionContract?.generation ?? 0;
  const fullScreenChanged = transitionContract?.fullScreenChanged === true;
  // a returning sheet can know its height a commit before its content mounts, so the clock waits for this generation's content commit
  const entersFullScreen =
    transitionContract?.fullScreenChanged === true &&
    transitionContract.to?.mode === "fullScreen";
  const waitForContentCommit =
    contentCommittedGeneration !== undefined &&
    shouldBoundaryWaitForContentCommit(transitionContract);

  useBoundaryClockStart({
    boundaryActive,
    morphStartedGeneration,
    morphProgress,
    transitionStartedGeneration,
    transitionStartedAt,
    transitionLayoutStartedGeneration,
    transitionCompletedGeneration,
    contentCommittedGeneration,
    waitForContentCommit,
    transitionGeneration,
    entersFullScreen,
    keyboardGate,
    keyboardCarrySheetHeight,
    safeAreaTop: safeAreaTopInset,
    keyboardHoldSheet,
    keyboardStays,
    sourceSafeAreaTop,
    destinationSafeAreaTop,
    onTransitionStart,
    onTransitionComplete,
  });

  useAnimatedReaction(
    () => ({
      active: boundaryActive.value,
      progress: morphProgress.value,
      sourceBackgroundScale: sourceBackgroundScale.value,
      destinationBackgroundScale: destinationBackgroundScale.value,
      sourceSafeAreaTop: sourceSafeAreaTop.value,
      destinationSafeAreaTop: destinationSafeAreaTop.value,
      visibility: visibilityProgress.value,
    }),
    (state, previous) => {
      const progress = Math.min(1, Math.max(0, state.progress));

      if (
        state.active &&
        progress >= 1 &&
        (!previous || previous.progress < 1)
      ) {
        logWorklet("BOUNDARY CLOCK REACHED END", {
          generation: transitionGeneration,
          progress,
          presentationFullScreen,
          transitionStartedAt: transitionStartedAt.value,
          transitionStartedGeneration: transitionStartedGeneration.value,
          transitionLayoutStartedGeneration:
            transitionLayoutStartedGeneration.value,
          transitionCompletedGeneration: transitionCompletedGeneration.value,
        });
      }

      if (previous?.active && !state.active) {
        logWorklet("BOUNDARY CLOCK INACTIVE", {
          generation: transitionGeneration,
          progress,
          presentationFullScreen,
          transitionStartedAt: transitionStartedAt.value,
          transitionStartedGeneration: transitionStartedGeneration.value,
          transitionLayoutStartedGeneration:
            transitionLayoutStartedGeneration.value,
          transitionCompletedGeneration: transitionCompletedGeneration.value,
        });
      }

      if (
        state.active &&
        progress < 1 &&
        fullScreenChanged &&
        boundaryGeneration.value !== transitionGeneration
      ) {
        // the mirrored progress is out before the new boundary's ends are, so what is on screen stays
        return;
      }

      if (state.active) {
        const nextBackgroundScale =
          state.sourceBackgroundScale +
          (state.destinationBackgroundScale -
            state.sourceBackgroundScale) *
            progress;
        const nextSafeAreaTop =
          state.sourceSafeAreaTop +
          (state.destinationSafeAreaTop - state.sourceSafeAreaTop) *
            progress;

        currentSafeAreaTop.value = nextSafeAreaTop;
        currentBackgroundScale.value = nextBackgroundScale;
        backgroundScale.value =
          1 + (nextBackgroundScale - 1) * state.visibility;

        if (progress >= 1) {
          boundaryActive.value = false;
          surfaceFillOpacity.value = presentationFullScreen ? 1 : 0;
        } else if (!presentationFullScreen) {
          surfaceFillOpacity.value = 0;
        }

        return;
      }

      currentSafeAreaTop.value = state.destinationSafeAreaTop;
      currentBackgroundScale.value = state.destinationBackgroundScale;
      backgroundScale.value =
        1 +
        (state.destinationBackgroundScale - 1) *
          state.visibility;
      surfaceFillOpacity.value = presentationFullScreen ? 1 : 0;
    },
    [
      backgroundScale,
      boundaryActive,
      boundaryGeneration,
      currentBackgroundScale,
      currentSafeAreaTop,
      destinationBackgroundScale,
      destinationSafeAreaTop,
      fullScreenChanged,
      morphProgress,
      presentationFullScreen,
      sourceBackgroundScale,
      sourceSafeAreaTop,
      surfaceFillOpacity,
      visibilityProgress,
    ],
  );

  const hold = keyboardGate?.hold;
  const fullScreenSafeAreaContentStyle = useAnimatedStyle(() => {
    const top =
      hold && resolveTrayKeyboardHeldTop(hold) !== null
        ? hold.contentTop.value
        : currentSafeAreaTop.value;

    return {
      transform: [
        { translateY: top + (hold?.contentCompensation.value ?? 0) },
      ],
    };
  }, [currentSafeAreaTop, hold]);
  const fullScreenSurfaceFillStyle = useAnimatedStyle(() => ({
    opacity: surfaceFillOpacity.value,
  }));

  return {
    fullScreenSafeAreaContentStyle,
    fullScreenSurfaceFillStyle,
  };
};
