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

// a step into a fullscreen keyboard step, or out of one, starts its boundary with the keyboard, only the start is shared and the boundary keeps its own curve, a boundary where the keyboard stays up has no keyboard start to wait for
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
    entersKeyboard:
      isBoundaryStep &&
      transition.to?.mode === "fullScreen" &&
      toKeyboard &&
      !fromKeyboard,
    leavesKeyboard:
      isBoundaryStep &&
      transition.from?.mode === "fullScreen" &&
      fromKeyboard &&
      !toKeyboard,
  };
};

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
