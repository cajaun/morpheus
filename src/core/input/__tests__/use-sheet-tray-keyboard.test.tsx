import React from "react";
import { beforeEach, describe, expect, it } from "@jest/globals";
import TestRenderer, { act } from "react-test-renderer";
import { useSheetTrayKeyboard } from "../use-tray-keyboard";

let mockKeyboardVisible = true;
const mockDismiss = jest.fn(() => Promise.resolve());

jest.mock("react-native-keyboard-controller", () => ({
  KeyboardController: {
    dismiss: (...args: unknown[]) => mockDismiss(...(args as [])),
    preload: jest.fn(),
  },
  KeyboardEvents: { addListener: () => ({ remove: jest.fn() }) },
  useKeyboardState: (selector: (state: { isVisible: boolean }) => boolean) =>
    selector({ isVisible: mockKeyboardVisible }),
}));

type Params = Parameters<typeof useSheetTrayKeyboard>[0];

const Probe = (props: Params) => {
  useSheetTrayKeyboard(props);
  return null;
};

// start on a keyboard-aware sheet step, then commit a sheet step change
const changeStep = (next: Partial<Params>) => {
  const base: Params = {
    visible: true,
    keyboardAware: true,
    targetKeyboardAware: false,
    sheetStepTransition: false,
    transitionGeneration: 1,
  };
  let renderer: TestRenderer.ReactTestRenderer;

  act(() => {
    renderer = TestRenderer.create(<Probe {...base} />);
  });
  act(() => {
    renderer.update(
      <Probe
        {...base}
        keyboardAware={false}
        sheetStepTransition
        transitionGeneration={2}
        {...next}
      />,
    );
  });
};

describe("useSheetTrayKeyboard step changes", () => {
  beforeEach(() => {
    mockDismiss.mockClear();
  });

  // the keyboard gate dismisses when the step's layout is ready so the keyboard starts with the sheet
  it("leaves a sheet step that puts the keyboard away to the keyboard gate", () => {
    changeStep({});

    expect(mockDismiss).not.toHaveBeenCalled();
  });

  it("leaves a keyboard-to-keyboard handoff to the focused input", () => {
    changeStep({ targetKeyboardAware: true });

    expect(mockDismiss).not.toHaveBeenCalled();
  });

  it("dismisses when the tray closes from a keyboard step", () => {
    changeStep({ visible: false, sheetStepTransition: false });

    expect(mockDismiss).toHaveBeenCalledWith({ keepFocus: false, animated: true });
  });
});

describe("useSheetTrayKeyboard on a fullscreen keyboard step", () => {
  const base: Params = {
    visible: true,
    keyboardAware: false,
    targetKeyboardAware: false,
    fullScreenKeyboardAware: true,
    interactive: true,
    sheetStepTransition: false,
    transitionGeneration: 1,
  };
  let latest: ReturnType<typeof useSheetTrayKeyboard>;
  let renderer: TestRenderer.ReactTestRenderer;
  const Reader = (props: Params) => {
    latest = useSheetTrayKeyboard(props);
    return null;
  };
  const start = (params: Partial<Params> = {}) =>
    act(() => {
      renderer = TestRenderer.create(<Reader {...base} {...params} />);
    });
  const update = (params: Partial<Params>) =>
    act(() => {
      renderer.update(<Reader {...base} {...params} />);
    });

  beforeEach(() => {
    mockKeyboardVisible = true;
    mockDismiss.mockClear();
  });

  it("moves the footer and never the shell", () => {
    start();

    expect(latest.fullScreenFooterFollows).toBe(true);
    expect(latest.stickyEnabled).toBe(false);
  });

  it("dismisses once when it moves to a fullscreen step without a field and holds the footer on the keyboard until it is gone", () => {
    start();
    const plain = { fullScreenKeyboardAware: false, transitionGeneration: 2 };
    update(plain);

    expect(mockDismiss).toHaveBeenCalledTimes(1);
    expect(latest.fullScreenFooterFollows).toBe(true);

    mockKeyboardVisible = false;
    update(plain);

    expect(mockDismiss).toHaveBeenCalledTimes(1);
    expect(latest.fullScreenFooterFollows).toBe(false);
  });

  it("leaves the dismissal to the fullscreen boundary and still rides the keyboard down", () => {
    start();
    update({
      fullScreenKeyboardAware: false,
      boundaryDismissesKeyboard: true,
      transitionGeneration: 2,
    });

    expect(mockDismiss).not.toHaveBeenCalled();
    expect(latest.fullScreenFooterFollows).toBe(true);
  });

  it("hands the keyboard to a sheet step that uses it", () => {
    start();
    update({
      fullScreenKeyboardAware: false,
      keyboardAware: true,
      transitionGeneration: 2,
    });

    expect(mockDismiss).not.toHaveBeenCalled();
    expect(latest.fullScreenFooterFollows).toBe(false);
    expect(latest.stickyEnabled).toBe(true);
  });

  it("takes the keyboard over from a sheet step that uses it", () => {
    start({ fullScreenKeyboardAware: false, keyboardAware: true });
    update({ transitionGeneration: 2 });

    expect(mockDismiss).not.toHaveBeenCalled();
    expect(latest.fullScreenFooterFollows).toBe(true);
  });

  it("ignores a nested tray's keyboard while covered", () => {
    mockKeyboardVisible = false;
    start();
    update({ interactive: false });
    mockKeyboardVisible = true;
    update({ interactive: false });
    // a later render must not pick the lease up either
    update({ interactive: false, transitionGeneration: 2 });

    // the keyboard belongs to the nested tray
    expect(latest.fullScreenFooterFollows).toBe(false);
  });

  it("treats the keyboard as leaving until it is down, even on a step that may bring one up", () => {
    const seen: boolean[] = [];
    const Leaving = (props: Params) => {
      seen.push(useSheetTrayKeyboard(props).leavingKeyboard);
      return null;
    };
    const step = {
      visible: true,
      keyboardAware: true,
      targetKeyboardAware: false,
      sheetStepTransition: true,
      stepLeavesKeyboard: true,
      transitionGeneration: 5,
    };
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(<Leaving {...step} />);
    });
    expect(seen.at(-1)).toBe(true);

    try {
      mockKeyboardVisible = false;
      act(() => renderer.update(<Leaving {...step} />));
      expect(seen.at(-1)).toBe(false);
      // the search is tapped
      mockKeyboardVisible = true;
      act(() => renderer.update(<Leaving {...step} />));
      expect(seen.at(-1)).toBe(false);
    } finally {
      mockKeyboardVisible = true;
    }
  });
});
