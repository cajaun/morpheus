import { type SharedValue } from "react-native-reanimated";

// a sheet's height moved natively with the keyboard
export type TrayKeyboardLayoutHold = {
  // only this step can take the height along
  generation: SharedValue<number>;
  // the offset the last step leaves and what landed steps have taken back
  offset: SharedValue<number>;
  compensation: SharedValue<number>;
  // the same two for what is inside the sheet
  contentOffset: SharedValue<number>;
  contentCompensation: SharedValue<number>;
  // read only while an offset is unsettled or a boundary turns back
  frameTop: SharedValue<number>;
  contentTop: SharedValue<number>;
  // the last boundary that held its frame
  heldGeneration: SharedValue<number>;
  // ios reports the keyboard's end as it starts and android each frame
  reportsFrames: boolean;
  // android weighs both ends of the offset while the keyboard is partway
  journey: TrayKeyboardJourney;
  // no keyboard moves so the offset plays on a native clock of its own
  glide?: {
    // 0 once the boundary goes without that clock
    generation: SharedValue<number>;
    // how far that boundary's lift was switched and taken back
    shift: SharedValue<number>;
    shiftGeneration: SharedValue<number>;
  };
  room?: TrayKeyboardRoomShift;
  // how much of the kept lift the offset has already
  keptBase?: SharedValue<number>;
  onSettled: (offset: number, contentOffset: number) => void;
  // the offsets stay as they are until the keyboard has landed
  onTurned: (offset: number, contentOffset: number) => void;
};

// what a sheet too tall for the space above the keyboard gives back
export type TrayKeyboardRoomShift = {
  // the step that carries it and what the sheet takes back before and after it
  generation: SharedValue<number>;
  from: SharedValue<number>;
  to: SharedValue<number>;
  // the space the sheet can rise and how much of that came from these steps
  room: SharedValue<number>;
  change: SharedValue<number>;
  safeAreaTop: SharedValue<number>;
  // the new room and the change and what is taken back for native
  onShifted: (room: number, change: number, back: number) => void;
  // the step has landed
  onLanded: () => void;
  // the keyboard was not up after all
  onSkipped: () => void;
};

// the stretch between the two offsets of the last step that held its height
export type TrayKeyboardJourney = {
  // 1 until it has landed
  unfinished: SharedValue<number>;
  // 1 is up and 0 is down
  heading: SharedValue<number>;
  aimed: SharedValue<number>;
  rest: SharedValue<number>;
  aimedContent: SharedValue<number>;
  restContent: SharedValue<number>;
  // stays at -1 unless a later step turned the keyboard around
  turnedTo: SharedValue<number>;
  // 1 while a fullscreen boundary turns back with its frame held
  holdsFrame: SharedValue<number>;
};

// the keyboard's start signal opens the gate so shell and content start on its frame
export type TrayKeyboardGate = {
  armedGeneration: SharedValue<number>;
  startedGeneration: SharedValue<number>;
  // 0 when the armed step puts the keyboard away
  armedTarget: SharedValue<number>;
  // a keyboard already moving opens the gate even when its signal came before arming
  keyboardProgress: SharedValue<number>;
  // stays at 0 before the first report
  keyboardHeight?: SharedValue<number>;
  // a step that puts the keyboard away dismisses it here so it starts with the sheet
  onLayoutReady?: (
    generation: number,
    holdOffset?: number,
    holdContentOffset?: number,
  ) => void;
  hold?: TrayKeyboardLayoutHold;
  // false when the field should focus itself
  focusWhenMoving?: (generation: number, focus: () => void) => boolean;
  // a step whose field never asks for focus never waits for the keyboard
  focusRequestedGeneration?: SharedValue<number>;
  // the sheet and its followers cover the same stretch of keyboard travel from here
  followFrom?: SharedValue<number>;
  followFromGeneration?: SharedValue<number>;
  // opener is 1 start signal or 2 moving progress or 3 wait limit or 4 no focus asked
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

// only a keyboard that stays away like with a hardware one connected runs into this limit
export const TRAY_KEYBOARD_MAX_WAIT_MS = 250;

const glidesWith = (gate: TrayKeyboardGate, generation: number) => {
  "worklet";

  return generation > 0 && gate.hold?.glide?.generation.value === generation;
};

// the native clock of a boundary without a moving keyboard has started
export const openTrayGlideGate = (
  gate: TrayKeyboardGate,
  generation: number,
) => {
  "worklet";

  if (gate.armedGeneration.value === generation) {
    recordTrayKeyboardGateOpened(gate, 1, performance.now());
    gate.startedGeneration.value = generation;
  }
};

// open the gate from the keyboard's ui thread start signal
export const openTrayKeyboardGate = (gate: TrayKeyboardGate) => {
  "worklet";

  if (glidesWith(gate, gate.armedGeneration.value)) {
    // focus going from field to field reports the keyboard too
    return;
  }

  if (gate.startedGeneration.value !== gate.armedGeneration.value) {
    recordTrayKeyboardGateOpened(gate, 1, performance.now());
  }

  gate.startedGeneration.value = gate.armedGeneration.value;
};

// a field asked for the keyboard or it is up and leaving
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

  // an exact match keeps a restarted tray or an earlier step from holding another transition
  if (
    gate === undefined ||
    gate.armedGeneration.value !== generation ||
    gate.startedGeneration.value === generation
  ) {
    return false;
  }

  if (glidesWith(gate, generation)) {
    return true;
  }

  // a keyboard-aware step without auto focus brings no keyboard so its layout starts at once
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
