// the sheet waits for a keyboard only when one is actually coming
import { describe, expect, it } from "@jest/globals";
import type { SharedValue } from "react-native-reanimated";
import {
  isTrayKeyboardGateClosed,
  type TrayKeyboardGate,
} from "../keyboard-gate";

const shared = (value: number) => ({ value }) as SharedValue<number>;

const gateFor = ({
  target,
  progress,
  focusRequestedGeneration,
}: {
  target: number;
  progress: number;
  focusRequestedGeneration?: number;
}) =>
  ({
    armedGeneration: shared(6),
    startedGeneration: shared(0),
    armedTarget: shared(target),
    keyboardProgress: shared(progress),
    focusRequestedGeneration:
      focusRequestedGeneration === undefined
        ? undefined
        : shared(focusRequestedGeneration),
    waitStartedAt: shared(0),
    openedAt: shared(0),
    openedBy: shared(0),
  }) as TrayKeyboardGate;

describe("keyboard gate", () => {
  it("holds a step whose field asked for focus until its keyboard starts", () => {
    const gate = gateFor({ target: 1, progress: 0, focusRequestedGeneration: 6 });

    expect(isTrayKeyboardGateClosed(gate, 6)).toBe(true);

    gate.keyboardProgress.value = 0.05;
    expect(isTrayKeyboardGateClosed(gate, 6)).toBe(false);
  });

  it("never holds a keyboard-aware step whose field is not auto focused", () => {
    const gate = gateFor({ target: 1, progress: 0, focusRequestedGeneration: 0 });

    expect(isTrayKeyboardGateClosed(gate, 6)).toBe(false);
    expect(gate.openedBy?.value).toBe(4);
  });

  it("ignores a focus request from an earlier step change", () => {
    const gate = gateFor({ target: 1, progress: 0, focusRequestedGeneration: 5 });

    expect(isTrayKeyboardGateClosed(gate, 6)).toBe(false);
  });

  it("still holds a step that puts a raised keyboard away", () => {
    const gate = gateFor({ target: 0, progress: 1, focusRequestedGeneration: 0 });

    expect(isTrayKeyboardGateClosed(gate, 6)).toBe(true);
  });

  it("keeps waiting when no field reports focus at all", () => {
    const gate = gateFor({ target: 1, progress: 0 });

    expect(isTrayKeyboardGateClosed(gate, 6)).toBe(true);
  });
});
