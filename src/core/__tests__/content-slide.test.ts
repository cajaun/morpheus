import { describe, expect, it, jest } from "@jest/globals";
import type { TrayTransitionContract } from "../../runtime/types";

jest.mock("react-native-reanimated", () =>
  jest.requireActual<object>("react-native-reanimated/mock"),
);
jest.mock("react-native-keyboard-controller", () => ({}));

// eslint-disable-next-line import/first
import { resolvePageSlideOffset } from "../../primitives/pages/model";
// eslint-disable-next-line import/first
import { resolveTrayContentSlide } from "../transition-motion-direction";

const endpoint = (stepIndex: number, slides: boolean) => ({
  trayId: "tray",
  stepIndex,
  stepKey: `step-${stepIndex}`,
  mode: "sheet" as const,
  ...(slides ? { contentTransition: "slide" as const } : undefined),
});
const contract = (overrides: Partial<TrayTransitionContract>) =>
  ({
    generation: 2,
    direction: "forward",
    stepChanged: true,
    fullScreenChanged: false,
    from: endpoint(0, false),
    to: endpoint(1, true),
    ...overrides,
  }) as TrayTransitionContract;

describe("step slide", () => {
  it("slides into the step that asks for it and back out the same way", () => {
    expect(resolveTrayContentSlide(contract({}))).toBe(1);
    expect(
      resolveTrayContentSlide(
        contract({
          direction: "backward",
          from: endpoint(1, true),
          to: endpoint(0, false),
        }),
      ),
    ).toBe(-1);
  });

  it("fades everywhere else", () => {
    expect(resolveTrayContentSlide(null)).toBe(0);
    // the sliding step is the one being left behind here
    expect(
      resolveTrayContentSlide(
        contract({ from: endpoint(1, true), to: endpoint(2, false) }),
      ),
    ).toBe(0);
    expect(resolveTrayContentSlide(contract({ fullScreenChanged: true }))).toBe(0);
    expect(resolveTrayContentSlide(contract({ direction: "none" }))).toBe(0);
  });
});

describe("page slide", () => {
  it("rests in place and keeps both pages a full width apart", () => {
    expect(resolvePageSlideOffset(1, 1, null, 1)).toBe(0);

    // a jump from the first page to the third passes no empty page
    for (const progress of [0, 0.5, 1, 1.5, 2]) {
      const leaving = resolvePageSlideOffset(0, 2, 0, progress);
      const entering = resolvePageSlideOffset(2, 2, 0, progress);
      expect(entering - leaving).toBeCloseTo(1);
    }

    expect(resolvePageSlideOffset(0, 0, 2, 2)).toBe(-1);
    expect(resolvePageSlideOffset(2, 0, 2, 0)).toBe(1);
  });
});
