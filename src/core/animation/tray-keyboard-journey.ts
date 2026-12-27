import { scheduleOnRN } from "react-native-worklets";
import { TRAY_KEYBOARD_CURVE_DURATION } from "../constants";
import { TRAY_KEYBOARD_FOLLOW_MAX_MS } from "./with-tray-keyboard-follow";
import type {
  TrayKeyboardGate,
  TrayKeyboardLayoutHold,
} from "../transition/keyboard-gate";

// answered once before anything moves so the sheet and its followers agree
export const holdsTrayHeightForKeyboard = (
  gate: TrayKeyboardGate | undefined,
  generation: number,
): gate is TrayKeyboardGate => {
  "worklet";

  return (
    gate?.hold !== undefined &&
    generation > 0 &&
    gate.hold.generation.value === generation &&
    gate.armedGeneration.value === generation &&
    // a keyboard already moving cannot take the height along any more
    gate.startedGeneration.value !== generation &&
    Math.abs(gate.keyboardProgress.value - (1 - gate.armedTarget.value)) < 0.01
  );
};

// landed means nothing of the sheet still moves natively with the keyboard
export const isTrayKeyboardHoldSettled = (
  hold: TrayKeyboardLayoutHold | undefined,
) => {
  "worklet";

  return (
    hold === undefined ||
    (Math.abs(hold.offset.value + hold.compensation.value) < 0.001 &&
      hold.journey.turnedTo.value < 0)
  );
};

// every value here cancels another so the sheet stays while native does the same on its side
export const foldTrayKeyboardOffsets = (
  hold: TrayKeyboardLayoutHold,
  kept: number,
  roomBack: number,
  onFolded: (folded: boolean, kept: number, roomBack: number) => void,
) => {
  "worklet";

  // a move that has begun goes by the offset it found
  const rests =
    isTrayKeyboardHoldSettled(hold) && hold.journey.unfinished.value !== 1;

  if (rests) {
    hold.offset.value += kept + roomBack;
    hold.compensation.value -= kept + roomBack;

    if (hold.keptBase) {
      hold.keptBase.value += kept;
    }

    if (hold.room) {
      hold.room.from.value -= roomBack;
      hold.room.to.value -= roomBack;
    }
  }

  scheduleOnRN(onFolded, rests, kept, roomBack);
};

// null when the boundary has its own frame
export const resolveTrayKeyboardHeldTop = (
  hold: TrayKeyboardLayoutHold | undefined,
) => {
  "worklet";

  if (hold === undefined) {
    return null;
  }

  const frameTop = hold.frameTop.value;

  return frameTop >= 0 &&
    (Math.abs(hold.offset.value + hold.compensation.value) >= 0.001 ||
      hold.journey.holdsFrame.value === 1)
    ? frameTop
    : null;
};

// called while the offset the step starts from is still in place
export const startTrayKeyboardJourney = (
  hold: TrayKeyboardLayoutHold,
  heading: number,
  offset: number,
  contentOffset: number,
) => {
  "worklet";

  const { journey } = hold;

  // laying out twice before the keyboard leaves still starts from the same end
  if (journey.unfinished.value !== 1 || journey.heading.value !== heading) {
    journey.rest.value = hold.offset.value;
    journey.restContent.value = hold.contentOffset.value;
  }

  journey.unfinished.value = 1;
  journey.heading.value = heading;
  journey.aimed.value = offset;
  journey.aimedContent.value = contentOffset;
  journey.turnedTo.value = -1;
  journey.holdsFrame.value = 0;
};

export const endTrayKeyboardJourney = (hold: TrayKeyboardLayoutHold) => {
  "worklet";

  hold.journey.unfinished.value = 0;
  hold.journey.turnedTo.value = -1;
  hold.journey.holdsFrame.value = 0;
};

// on android a step takes over a partway keyboard and both offsets keep their weight
export const turnTrayKeyboardJourney = (
  hold: TrayKeyboardLayoutHold,
  heading: number,
) => {
  "worklet";

  const { journey } = hold;
  const same = journey.heading.value === heading;
  const offset = same ? journey.aimed.value : journey.rest.value;
  const contentOffset = same
    ? journey.aimedContent.value
    : journey.restContent.value;
  const shift = offset + hold.compensation.value;
  const contentShift = contentOffset + hold.contentCompensation.value;

  hold.offset.value = offset;
  hold.compensation.value = -offset;
  hold.contentOffset.value = contentOffset;
  hold.contentCompensation.value = -contentOffset;
  journey.turnedTo.value = heading;

  return { shift, contentShift };
};

// android's curves differ by phone so the keyboard ends when it says so
export const hasTrayKeyboardLanded = (
  gate: TrayKeyboardGate,
  elapsed: number,
) => {
  "worklet";

  return gate.hold?.reportsFrames
    ? Math.abs(gate.keyboardProgress.value - gate.armedTarget.value) <
        0.00001 || elapsed >= TRAY_KEYBOARD_FOLLOW_MAX_MS
    : elapsed >= TRAY_KEYBOARD_CURVE_DURATION;
};

// a keyboard that gave up on its way leaves the sheet where it started
export const missedTrayKeyboardEnd = (gate: TrayKeyboardGate) => {
  "worklet";

  return (
    gate.hold?.reportsFrames === true &&
    Math.abs(gate.keyboardProgress.value - gate.armedTarget.value) > 0.5
  );
};
