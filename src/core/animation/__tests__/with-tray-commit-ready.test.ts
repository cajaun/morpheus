import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import type { SharedValue } from "react-native-reanimated";
import {
  TRAY_COMMIT_READY_MAX_FRAMES,
  withTrayCommitReady,
} from "../with-tray-commit-ready";

let mockCommits: boolean[] = [];

jest.mock("react-native-reanimated", () => ({
  defineAnimation: (_starting: unknown, factory: () => unknown) => factory(),
}));

jest.mock("react-native-worklets", () => ({
  scheduleOnRN: (callback: (...args: unknown[]) => void, ...args: unknown[]) =>
    callback(...args),
}));

jest.mock("../commit-in-event", () => ({
  commitPendingStyles: () => mockCommits.shift() ?? false,
}));

type Ready = {
  onStart: (a: Ready) => void;
  onFrame: (a: Ready) => boolean;
};

const start = (onReady: (generation: number) => void) => {
  const animation = withTrayCommitReady(
    { value: 0 } as SharedValue<number>,
    null as never,
    onReady,
    3,
  ) as unknown as Ready;
  animation.onStart(animation);
  return animation;
};

describe("dismissing the keyboard once a commit goes through", () => {
  beforeEach(() => {
    mockCommits = [];
  });

  it("waits for the first frame that commits", () => {
    mockCommits = [false, false, true];
    const onReady = jest.fn();
    const animation = start(onReady);

    expect(animation.onFrame(animation)).toBe(false);
    expect(animation.onFrame(animation)).toBe(false);
    expect(onReady).not.toHaveBeenCalled();
    expect(animation.onFrame(animation)).toBe(true);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(onReady).toHaveBeenCalledWith(3);
  });

  it("is a wrapper, a plain animation from 0 to 0 would never run", () => {
    expect(start(jest.fn())).toMatchObject({ isHigherOrder: true });
  });

  it("never holds the keyboard past its limit", () => {
    const onReady = jest.fn();
    const animation = start(onReady);

    for (let frame = 1; frame < TRAY_COMMIT_READY_MAX_FRAMES; frame += 1) {
      expect(animation.onFrame(animation)).toBe(false);
    }

    expect(animation.onFrame(animation)).toBe(true);
    expect(onReady).toHaveBeenCalledTimes(1);
  });
});
