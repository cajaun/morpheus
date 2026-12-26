import type { TrayTransitionContract } from "../../runtime/types";

export type KeyboardSheetTransitionIntent = {
  isSheetStepTransition: boolean;
  sourceOwnsKeyboard: boolean;
  targetOwnsKeyboard: boolean;
  entersKeyboard: boolean;
  leavesKeyboard: boolean;
};

// resolved once so shell and content and sticky host share one keyboard policy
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

// a boundary where the keyboard stays up has no keyboard start to wait for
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

// the keyboard stays where it is across a boundary between two steps that type
export const doesKeyboardStayAcrossBoundary = (
  transition: TrayTransitionContract | null | undefined,
) =>
  transition?.stepChanged === true &&
  transition.fullScreenChanged === true &&
  transition.from?.keyboardAware === true &&
  transition.to?.keyboardAware === true;

// a fullscreen keyboard step never moves its shell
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

// a shell laid out frame by frame falls behind a footer that moves natively
export const doesShellMoveNativelyAcrossBoundary = (
  transition: TrayTransitionContract | null | undefined,
) =>
  transition?.stepChanged === true &&
  transition.fullScreenChanged === true &&
  (transition.from?.keyboardAware === true ||
    transition.to?.keyboardAware === true);

// a handoff is a sheet step where either end owns the keyboard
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

// a step without a layout participant dismisses at commit so the duty never goes unowned
export const resolveKeyboardDismissTiming = ({
  leavesKeyboard,
  layoutParticipant,
}: {
  leavesKeyboard: boolean;
  layoutParticipant: boolean;
}): KeyboardDismissTiming =>
  !leavesKeyboard ? "none" : layoutParticipant ? "withLayout" : "now";
