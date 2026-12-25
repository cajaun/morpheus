import { type SharedValue } from "react-native-reanimated";

// a sheet's height moved by iOS inside the keyboard's animation, see keyboard-step-hold
export type TrayKeyboardLayoutHold = {
  // the step whose keyboard waits for the sheet's layout, only that one can take the height along
  generation: SharedValue<number>;
  // how far the last step leaves the sheet offset, and that distance taken back by the steps that have landed
  offset: SharedValue<number>;
  compensation: SharedValue<number>;
  // the same two for what is inside the sheet, which leaves room for the status bar in fullscreen
  contentOffset: SharedValue<number>;
  contentCompensation: SharedValue<number>;
  // where a fullscreen boundary keeps the shell's top edge and its content while iOS moves them, read only while an offset is unsettled
  frameTop: SharedValue<number>;
  contentTop: SharedValue<number>;
  // the last boundary that held its frame
  heldGeneration: SharedValue<number>;
  onSettled: (offset: number, contentOffset: number) => void;
};

// a keyboard step arms the gate with its generation and the keyboard's UI-thread start signal opens it, so shell, content and keyboard start on one frame
export type TrayKeyboardGate = {
  armedGeneration: SharedValue<number>;
  startedGeneration: SharedValue<number>;
  // 1 when the armed step brings the keyboard up, 0 when it puts it away
  armedTarget: SharedValue<number>;
  // the keyboard's UI-thread progress, a keyboard already moving opens the gate even if its start signal came before arming
  keyboardProgress: SharedValue<number>;
  // the raised keyboard's height as last reported, 0 before the first one
  keyboardHeight?: SharedValue<number>;
  // runs when an armed step's layout is ready to move, a step that puts the keyboard away dismisses it here so it starts with the sheet
  onLayoutReady?: (
    generation: number,
    holdOffset?: number,
    holdContentOffset?: number,
  ) => void;
  // iOS only
  hold?: TrayKeyboardLayoutHold;
  // takes a field's focus when its step rides the keyboard out of fullscreen and gives it once the shell moves, false when the field should focus itself
  focusWhenMoving?: (generation: number, focus: () => void) => boolean;
  // the generation whose incoming step asked a field for focus, a step that brings the keyboard up but focuses nothing never waits for it
  focusRequestedGeneration?: SharedValue<number>;
  // where the keyboard was when the first sheet dimension started following it, so the sheet and everything following it cover the same stretch of keyboard travel
  followFrom?: SharedValue<number>;
  followFromGeneration?: SharedValue<number>;
  // diagnostics reset on arming, wait start, open time and opener (1 start signal, 2 progress already moving, 3 wait limit, 4 no field asked for focus)
  waitStartedAt?: SharedValue<number>;
  openedAt?: SharedValue<number>;
  openedBy?: SharedValue<number>;
};

export const recordTrayKeyboardGateOpened = (
  gate: TrayKeyboardGate,
  by: number,
  at: number,
) => {
  "worklet";

  if (gate.openedBy && gate.openedAt && gate.openedBy.value === 0) {
    gate.openedAt.value = at;
    gate.openedBy.value = by;
  }
};

// a sheet riding the keyboard is already moving and its keyboard was only just asked for, so it gives it longer
export const TRAY_KEYBOARD_CARRY_MAX_WAIT_MS = 250;

// a keyboard that never moves cannot hold the transition, real keyboard starts land 25-35 ms after the sheet
export const TRAY_KEYBOARD_GATE_MAX_WAIT_MS = 120;

// open the gate from the keyboard's UI-thread start signal
export const openTrayKeyboardGate = (gate: TrayKeyboardGate) => {
  "worklet";

  if (gate.startedGeneration.value !== gate.armedGeneration.value) {
    recordTrayKeyboardGateOpened(gate, 1, performance.now());
  }

  gate.startedGeneration.value = gate.armedGeneration.value;
};

// whether the keyboard really moves with this generation, a field asked for it or it is up and leaving
export const isTrayKeyboardMovingWith = (
  gate: TrayKeyboardGate | undefined,
  generation: number,
) => {
  "worklet";

  if (gate === undefined || gate.armedGeneration.value !== generation) {
    return false;
  }

  return gate.armedTarget.value === 1
    ? gate.focusRequestedGeneration === undefined ||
        gate.focusRequestedGeneration.value === generation
    : gate.keyboardProgress.value > 0.01;
};

export const isTrayKeyboardGateClosed = (
  gate: TrayKeyboardGate | undefined,
  generation: number,
) => {
  "worklet";

  // exact generation match, a restarted tray or an earlier armed step never holds an unrelated transition
  if (
    gate === undefined ||
    gate.armedGeneration.value !== generation ||
    gate.startedGeneration.value === generation
  ) {
    return false;
  }

  // a keyboard-aware step whose field is not auto focused brings no keyboard, so its layout starts at once
  if (
    gate.armedTarget.value === 1 &&
    gate.focusRequestedGeneration !== undefined &&
    gate.focusRequestedGeneration.value !== generation
  ) {
    recordTrayKeyboardGateOpened(gate, 4, performance.now());
    return false;
  }

  const keyboardStartProgress = 1 - gate.armedTarget.value;
  const closed =
    Math.abs(gate.keyboardProgress.value - keyboardStartProgress) < 0.01;

  if (!closed) {
    recordTrayKeyboardGateOpened(gate, 2, performance.now());
  }

  return closed;
};
