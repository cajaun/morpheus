import { type SharedValue } from "react-native-reanimated";

// a sheet's height moved natively with the keyboard, see keyboard-step-hold
export type TrayKeyboardLayoutHold = {
  // the step whose keyboard waits for the sheet's layout, only that one can take the height along
  generation: SharedValue<number>;
  // how far the last step leaves the sheet offset, and that distance taken back by the steps that have landed
  offset: SharedValue<number>;
  compensation: SharedValue<number>;
  // the same two for what is inside the sheet, which leaves room for the status bar in fullscreen
  contentOffset: SharedValue<number>;
  contentCompensation: SharedValue<number>;
  // where a fullscreen boundary keeps the shell's top edge and its content while they are moved natively, read only while an offset is unsettled or a boundary turns back
  frameTop: SharedValue<number>;
  contentTop: SharedValue<number>;
  // the last boundary that held its frame
  heldGeneration: SharedValue<number>;
  // Android reports the keyboard's position on every frame, iOS its end as it starts
  reportsFrames: boolean;
  // Android only, a keyboard partway up weighs both ends of the offset, so a step that turns it around needs to know them
  journey: TrayKeyboardJourney;
  // a fullscreen boundary with the keyboard up at both ends, no keyboard moves, so the offset plays on a native clock of its own
  glide?: {
    // the boundary that waits for that clock, 0 once it goes without
    generation: SharedValue<number>;
    // how far that boundary's lift was switched and taken back, see keyboard-fit
    shift: SharedValue<number>;
    shiftGeneration: SharedValue<number>;
  };
  room?: TrayKeyboardRoomShift;
  onSettled: (offset: number, contentOffset: number) => void;
  // the offsets stay as they are until the keyboard has landed
  onTurned: (offset: number, contentOffset: number) => void;
};

// what a sheet too tall for the space above the keyboard gives back, across a step that keeps the keyboard up, see tray-keyboard-room
export type TrayKeyboardRoomShift = {
  // the step that carries it, and what the sheet takes back before and after it
  generation: SharedValue<number>;
  from: SharedValue<number>;
  to: SharedValue<number>;
  // the space the sheet can rise, and how much of that came from these steps
  room: SharedValue<number>;
  change: SharedValue<number>;
  safeAreaTop: SharedValue<number>;
  // the new room, the change and what is taken back, for native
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
  // the end it was heading for, 1 up and 0 down, and the offset there and at the other end
  heading: SharedValue<number>;
  aimed: SharedValue<number>;
  rest: SharedValue<number>;
  aimedContent: SharedValue<number>;
  restContent: SharedValue<number>;
  // the end a later step sent the keyboard to instead of settling at once, -1 without one
  turnedTo: SharedValue<number>;
  // 1 while a fullscreen boundary turns back with its frame held
  holdsFrame: SharedValue<number>;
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

// how long a tray waits for a keyboard that was asked for and has not moved, a safety limit and never part of a normal move, which starts on the keyboard's own signal, typically 25-35 ms in, only a keyboard that stays away, like with a hardware one connected, runs into it, and it is generous because giving up on a slow first keyboard moves the tray without it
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

// open the gate from the keyboard's UI-thread start signal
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

  if (glidesWith(gate, generation)) {
    return true;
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
