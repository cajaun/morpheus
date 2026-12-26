import { useCallback, useContext } from "react";
import { useAnimatedReaction } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { TrayFooterCrossfadeLayer } from "./crossfade-layer";
import { TrayRevealedStepContent } from "../../tray-step-content";
import { useTrayTransitionStart } from "../transition-start";
import { TrayStepFooterMetricsContext } from "./contexts";
import { isTrayKeyboardHoldSettled } from "../animation/tray-keyboard-journey";
import { TrayKeyboardGateContext } from "../visual-view/contexts";
import { useStepFooterState } from "./placement-store";
import {
  useProfiledTrayEffect,
  useProfiledTrayLayoutEffect,
} from "../../telemetry/tray-layout-effect-profiler";
import { useFooterReport, TrayStepFooterBody } from "./footer-body";

// an entering footer lives in its step's content and pins once the step change completes
export const TrayStepFooterLayers = ({
  skipEntering,
  fullScreenBoundaryExit,
}: {
  skipEntering: boolean;
  fullScreenBoundaryExit: boolean;
}) => {
  const metrics = useContext(TrayStepFooterMetricsContext);
  const { store, state } = useStepFooterState();
  const report = useFooterReport();
  const transitionStart = useTrayTransitionStart();
  const pendingGeneration = Math.max(
    state.placement === "content" ? state.generation : 0,
    state.exiting?.generation ?? 0,
    ...state.covered.map((footer) => footer.generation),
  );

  useProfiledTrayLayoutEffect(
    "core/step-footer#4",
    () => {
      store?.finishRemoval();
    },
    [state, store],
  );

  // a step without a footer releases the reserve before the sheet measures the new content
  useProfiledTrayLayoutEffect(
    "core/step-footer#3",
    () => {
      if (state.key == null) {
        report(0);
      }
    },
    [report, state.key],
  );

  useProfiledTrayEffect(
    "core/step-footer#1",
    () => () => {
      // release the reserve when the host is reused for another tray
      if (metrics) {
        metrics.heightRef.current = 0;
        metrics.height.value = 0;
      }
    },
    [metrics],
  );

  const settle = useCallback(
    (generation: number) => store?.settle(generation),
    [store],
  );
  const completedGeneration = transitionStart?.completedGeneration;
  const hold = useContext(TrayKeyboardGateContext)?.hold;

  // an entering footer moves here once its transition completes
  useAnimatedReaction(
    () =>
      pendingGeneration > 0 &&
      completedGeneration !== undefined &&
      completedGeneration.value >= pendingGeneration &&
      // the keyboard brings the sheet home after its layout clock ends so the pin waits for both
      isTrayKeyboardHoldSettled(hold),
    (done, previous) => {
      if (done && previous !== true) {
        scheduleOnRN(settle, pendingGeneration);
      }
    },
    [completedGeneration, hold, pendingGeneration, settle],
  );

  if (state.placement !== "pinned" || state.key == null) {
    return null;
  }

  return (
    <TrayRevealedStepContent
      key={state.key}
      stepKey={`footer:${state.key}`}
      scale={false}
      // a footer from the content or the opening tray shows at once
      skipEntering={skipEntering || state.settled}
      // a footer that leaves with its content hands off to the exiting slot instead of fading here
      skipExiting={state.exit === "withContent"}
      fullScreenBoundaryExit={fullScreenBoundaryExit}
      pointerEvents="box-none"
    >
      {/* one keyed list so a footer keeps its own views when the next one covers it */}
      {[...state.covered, state].map((footer) => {
        const covered = footer !== state;

        return (
          <TrayFooterCrossfadeLayer
            key={footer.layer}
            covered={covered}
            fadesIn={!covered && state.covered.length > 0}
          >
            <TrayStepFooterBody
              state={footer}
              inContent={false}
              reports={!covered}
            />
          </TrayFooterCrossfadeLayer>
        );
      })}
    </TrayRevealedStepContent>
  );
};
