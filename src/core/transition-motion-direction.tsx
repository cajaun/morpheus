import { createContext, useContext } from "react";
import type { TrayTransitionContract } from "../runtime/types";
import {
  FULL_SCREEN_BOUNDARY_CONTENT_SCALE,
  MORPH_ENTERING_SCALE,
  MORPH_EXITING_SCALE,
} from "./constants";

export type TrayContentMotionDirection = -1 | 1;

export const FORWARD_CONTENT_MOTION: TrayContentMotionDirection = 1;
export const BACKWARD_CONTENT_MOTION: TrayContentMotionDirection = -1;

// the active contract decides so ordinary reversals keep their direction
export const resolveActiveFullScreenBoundaryExit = (
  configuredBoundaryExit: boolean,
  fullScreenChanged: boolean,
) => {
  "worklet";

  return configuredBoundaryExit && fullScreenChanged;
};

export const resolveTrayContentMotionDirection = (
  transition: TrayTransitionContract | null | undefined,
): TrayContentMotionDirection =>
  transition?.direction === "backward"
    ? BACKWARD_CONTENT_MOTION
    : FORWARD_CONTENT_MOTION;

// 1 slides toward the next step and -1 back and 0 fades
export type TrayContentSlide = -1 | 0 | 1;

export const resolveTrayContentSlide = (
  transition: TrayTransitionContract | null | undefined,
): TrayContentSlide => {
  if (
    !transition?.stepChanged ||
    transition.fullScreenChanged ||
    transition.direction === "none" ||
    transition.from?.trayId !== transition.to?.trayId
  ) {
    return 0;
  }

  const backward = transition.direction === "backward";
  const laterStep = backward ? transition.from : transition.to;

  if (laterStep?.contentTransition !== "slide") {
    return 0;
  }

  return backward ? -1 : 1;
};

export const resolveMorphEnteringScale = ({
  scale,
  synchronizedFullScreen,
  direction,
}: {
  scale: boolean;
  synchronizedFullScreen: boolean;
  direction: TrayContentMotionDirection;
}) => {
  "worklet";

  if (synchronizedFullScreen || !scale) {
    return FULL_SCREEN_BOUNDARY_CONTENT_SCALE;
  }

  return direction === BACKWARD_CONTENT_MOTION
    ? MORPH_EXITING_SCALE
    : MORPH_ENTERING_SCALE;
};

export const resolveMorphExitingScale = ({
  scale,
  fullScreenBoundaryExit,
  direction,
}: {
  scale: boolean;
  fullScreenBoundaryExit: boolean;
  direction: TrayContentMotionDirection;
}) => {
  "worklet";

  if (fullScreenBoundaryExit || !scale) {
    return FULL_SCREEN_BOUNDARY_CONTENT_SCALE;
  }

  return direction === BACKWARD_CONTENT_MOTION
    ? MORPH_ENTERING_SCALE
    : MORPH_EXITING_SCALE;
};

const TrayContentMotionDirectionContext =
  createContext<TrayContentMotionDirection | null>(null);

export const TrayContentMotionDirectionProvider =
  TrayContentMotionDirectionContext.Provider;

export const useTrayContentMotionDirection = () =>
  useContext(TrayContentMotionDirectionContext);

const TrayContentSlideContext = createContext<TrayContentSlide>(0);

export const TrayContentSlideProvider = TrayContentSlideContext.Provider;

export const useTrayContentSlide = () => useContext(TrayContentSlideContext);
