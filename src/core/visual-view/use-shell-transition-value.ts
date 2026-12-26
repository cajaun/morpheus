import { useMemo } from "react";
import { createTrayLayoutTransition } from "../animation/tray-layout";
import { createTrayLayoutFollowerTransition } from "../animation/tray-layout-follower";
import {
  resolveTrayContentMotionDirection,
  resolveTrayContentSlide,
} from "../transition-motion-direction";
import type { TrayKeyboardGate } from "../transition-start";
import type { TrayShellTransitionValue } from "./contexts";
import type { TrayVisualShellProps } from "./props";

type ShellTransitionValueParams = Pick<
  TrayVisualShellProps,
  "shared" | "handlers" | "transitionContract"
> & {
  keyboardGate: TrayKeyboardGate | null;
  keyboardStaysBetweenSheets: boolean;
  keyboardStepTransition: boolean;
  layoutStartRequired: boolean;
  instrumentationEnabled: boolean;
};

// the one transition snapshot that shell and content and followers all read
export const useShellTransitionValue = ({
  shared: {
    morphProgress,
    transitionGenerationValue,
    fullScreenChangedValue,
    transitionStartedAt,
    transitionStartedGeneration,
    transitionLayoutStartedGeneration,
    transitionCompletedGeneration,
  },
  handlers: {
    handleLayoutTransitionConfigured,
    handleLayoutTransitionStart,
    handleLayoutTransitionComplete,
  },
  transitionContract,
  keyboardGate,
  keyboardStaysBetweenSheets,
  keyboardStepTransition,
  layoutStartRequired,
  instrumentationEnabled,
}: ShellTransitionValueParams) => {
  // resolve direction during render so entering and exiting content share one transition snapshot
  const contentMotionDirection =
    resolveTrayContentMotionDirection(transitionContract);
  const contentSlide = resolveTrayContentSlide(transitionContract);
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

  return useMemo<TrayShellTransitionValue>(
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
};
