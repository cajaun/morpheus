import type { TrayTransitionContract } from "../../runtime/types";

export type KeyboardSheetTransitionIntent = {
  isSheetStepTransition: boolean;
  sourceOwnsKeyboard: boolean;
  targetOwnsKeyboard: boolean;
  entersKeyboard: boolean;
  leavesKeyboard: boolean;
};

// resolve keyboard ownership once from the transition descriptor so shell, content and sticky host share one policy
export const resolveKeyboardSheetTransitionIntent = (
  transition: TrayTransitionContract | null | undefined,
): KeyboardSheetTransitionIntent => {
  const isSheetStepTransition =
    transition?.stepChanged === true &&
    transition.fullScreenChanged === false &&
    transition.from?.trayId === transition.to?.trayId &&
    transition.from?.mode === "sheet" &&
    transition.to?.mode === "sheet";
  const sourceOwnsKeyboard = transition?.from?.keyboardAware === true;
  const targetOwnsKeyboard = transition?.to?.keyboardAware === true;

  return {
    isSheetStepTransition,
    sourceOwnsKeyboard,
    targetOwnsKeyboard,
    entersKeyboard:
      isSheetStepTransition && !sourceOwnsKeyboard && targetOwnsKeyboard,
    leavesKeyboard:
      isSheetStepTransition && sourceOwnsKeyboard && !targetOwnsKeyboard,
  };
};

export type KeyboardBoundaryIntent = {
  entersKeyboard: boolean;
  leavesKeyboard: boolean;
};

// a step across the fullscreen boundary that brings the keyboard up or puts it away starts with the keyboard, a boundary where the keyboard stays up has no keyboard start to wait for
export const resolveKeyboardBoundaryIntent = (
  transition: TrayTransitionContract | null | undefined,
): KeyboardBoundaryIntent => {
  const isBoundaryStep =
    transition?.stepChanged === true &&
    transition.fullScreenChanged === true &&
    transition.from?.trayId === transition.to?.trayId;
  const fromKeyboard = transition?.from?.keyboardAware === true;
  const toKeyboard = transition?.to?.keyboardAware === true;

  return {
    entersKeyboard: isBoundaryStep && toKeyboard && !fromKeyboard,
    leavesKeyboard: isBoundaryStep && fromKeyboard && !toKeyboard,
  };
};

// a step across the fullscreen boundary between two that type, the keyboard stays where it is
export const doesKeyboardStayAcrossBoundary = (
  transition: TrayTransitionContract | null | undefined,
) =>
  transition?.stepChanged === true &&
  transition.fullScreenChanged === true &&
  transition.from?.keyboardAware === true &&
  transition.to?.keyboardAware === true;

// whether the shell rides the keyboard across a fullscreen boundary, up into a sheet's keyboard step or down out of one, a fullscreen keyboard step never moves its shell
export const doesKeyboardCarryBoundary = (
  transition: TrayTransitionContract | null | undefined,
) => {
  if (
    transition?.stepChanged !== true ||
    transition.fullScreenChanged !== true
  ) {
    return false;
  }

  return transition.to?.mode === "sheet"
    ? transition.to.keyboardAware === true
    : transition.from?.keyboardAware === true &&
        transition.to?.keyboardAware !== true;
};

// whether the shell crosses the fullscreen boundary on a native motion, with the keyboard as it comes or goes, or on one of its own while the keyboard stays, its footer already moves natively and a shell laid out frame by frame falls behind it
export const doesShellMoveNativelyAcrossBoundary = (
  transition: TrayTransitionContract | null | undefined,
) =>
  transition?.stepChanged === true &&
  transition.fullScreenChanged === true &&
  (transition.from?.keyboardAware === true ||
    transition.to?.keyboardAware === true);

// a keyboard handoff is a sheet-to-sheet step change where either endpoint owns the keyboard, fullscreen boundaries stay on their own clock
export const isKeyboardAwareSheetStepTransition = (
  transition: TrayTransitionContract | null | undefined,
) => {
  const intent = resolveKeyboardSheetTransitionIntent(transition);

  return (
    intent.isSheetStepTransition &&
    (intent.sourceOwnsKeyboard || intent.targetOwnsKeyboard)
  );
};

export type KeyboardDismissTiming = "none" | "withLayout" | "now";

// a step that puts the keyboard away dismisses it when its layout participant starts, a step without one dismisses at commit so the duty never goes unowned
export const resolveKeyboardDismissTiming = ({
  leavesKeyboard,
  layoutParticipant,
}: {
  leavesKeyboard: boolean;
  layoutParticipant: boolean;
}): KeyboardDismissTiming =>
  !leavesKeyboard ? "none" : layoutParticipant ? "withLayout" : "now";
