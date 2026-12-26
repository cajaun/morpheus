// a step between two sheets with the keyboard up, one of them too tall for the space above it, the sheet's layout animation brings its new height and carries the change in what the tall one gives back along on the same clock, native hears of it at any time during the step, its one write moves nothing by itself
import type { SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import {
  HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  TRAY_KEYBOARD_GAP,
  TRAY_KEYBOARD_TOP_GAP,
} from "../constants";
import type {
  TrayKeyboardGate,
  TrayKeyboardRoomShift,
} from "../transition/keyboard-gate";

// no software keyboard needs more room than this, a sheet with more space above it never has to give way
export const TRAY_KEYBOARD_MAX_TRAVEL = 400;

type RoomClock = {
  morphProgress?: SharedValue<number>;
  startedGeneration: SharedValue<number>;
  completedGeneration: SharedValue<number>;
};

// what the sheet takes back right now, the last value stays once a step has landed, so nothing changes hands
export const resolveTrayKeyboardRoomBack = (
  shift: TrayKeyboardRoomShift | undefined,
  clock: RoomClock | undefined,
) => {
  "worklet";

  if (shift === undefined) {
    return 0;
  }

  const generation = shift.generation.value;

  if (
    !clock?.morphProgress ||
    generation <= 0 ||
    clock.completedGeneration.value >= generation
  ) {
    return shift.to.value;
  }

  const progress =
    clock.startedGeneration.value < generation
      ? 0
      : Math.min(1, Math.max(0, clock.morphProgress.value));

  return shift.from.value + (shift.to.value - shift.from.value) * progress;
};

// called as the sheet's layout animation is set up, before its first frame
export const startTrayKeyboardRoomShift = (
  gate: TrayKeyboardGate | undefined,
  clock: RoomClock,
  generation: number,
  targetHeight: number,
  // the keyboard is up in the step before and in this one
  keyboardStays: boolean,
) => {
  "worklet";

  const shift = gate?.hold?.room;

  if (gate === undefined || shift === undefined || generation <= 0) {
    return;
  }

  const unfinished =
    shift.generation.value > 0 &&
    clock.completedGeneration.value < shift.generation.value;
  const shown = resolveTrayKeyboardRoomBack(shift, clock);
  const keyboardHeight = gate.keyboardHeight?.value ?? 0;
  const shifts =
    keyboardStays &&
    // a height that changes after the step has landed has no clock to go by
    clock.completedGeneration.value < generation &&
    keyboardHeight > 0 &&
    gate.keyboardProgress.value > 0.99;

  if (shifts) {
    const lift = keyboardHeight - TRAY_KEYBOARD_GAP;
    const room = shift.room.value;
    const next = Math.min(
      TRAY_KEYBOARD_MAX_TRAVEL,
      SCREEN_HEIGHT -
        HORIZONTAL_MARGIN -
        targetHeight -
        shift.safeAreaTop.value -
        TRAY_KEYBOARD_TOP_GAP,
    );
    // native takes whole points
    const change = Math.round(next - room);
    const back =
      shift.to.value +
      Math.round(Math.max(0, lift - room) - Math.max(0, lift - room - change));

    shift.room.value = room + change;
    shift.change.value += change;
    shift.from.value = shown;
    shift.to.value = back;
    shift.generation.value = generation;
    scheduleOnRN(shift.onShifted, room + change, shift.change.value, back);
    return;
  }

  if (unfinished) {
    // a step that cuts another one short takes the rest of its way along
    shift.from.value = shown;
    shift.generation.value = generation;
  }

  if (keyboardStays) {
    scheduleOnRN(shift.onSkipped);
  }
};
