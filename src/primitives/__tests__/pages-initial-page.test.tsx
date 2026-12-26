// a preloaded pager opens on the page its step asks for
import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import React from "react";
import TestRenderer, { act } from "react-test-renderer";

// the pages footer follows the keyboard
jest.mock("react-native-keyboard-controller", () => ({}));

// eslint-disable-next-line import/first
import { useTrayPagesTransition } from "../pages/use-tray-pages-transition";

let pager!: ReturnType<typeof useTrayPagesTransition>;

const Pager = ({ initialPage }: { initialPage: number }) => {
  pager = useTrayPagesTransition({
    initialPage,
    totalPages: 3,
    trayId: null,
    activeStepKey: null,
    requestPageTransition: jest.fn(() => null),
    transitions: {} as never,
  });
  return null;
};

const render = (initialPage: number) => {
  let renderer!: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(<Pager initialPage={initialPage} />);
  });

  return (nextPage: number) =>
    act(() => {
      renderer.update(<Pager initialPage={nextPage} />);
    });
};

describe("initial page", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("follows a change that arrives before the first move", () => {
    const update = render(1);
    update(0);

    expect(pager.pageIndex).toBe(0);
    expect(pager.progress.value).toBe(0);
    expect(pager.transitionFromIndex).toBeNull();
  });

  it("leaves the page alone after the first move", async () => {
    const update = render(0);
    act(() => pager.nextPage());
    // the move has to end before the test does or its last update logs too late
    await act(async () => {
      await jest.runAllTimersAsync();
    });
    expect(pager.transitionFromIndex).toBeNull();

    update(2);
    expect(pager.pageIndex).toBe(1);
  });
});
