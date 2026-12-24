import { describe, expect, it } from "@jest/globals";
import { resolveTitleAnchor } from "../tray-step-content";

const settled = {
  anchor: "center" as const,
  titleChanged: false,
  centered: true,
  layoutOffset: 125,
};

describe("resolveTitleAnchor", () => {
  it("leaves a title that mounts centered to layout", () => {
    expect(resolveTitleAnchor(settled)).toBe("center");
  });

  it("pins the layer where layout had it when the title changes or leaves the center", () => {
    expect(resolveTitleAnchor({ ...settled, titleChanged: true })).toBe(125);
    expect(resolveTitleAnchor({ ...settled, centered: false })).toBe(125);
  });

  it("never moves a pinned layer again", () => {
    for (const anchor of [0, 125]) {
      expect(
        resolveTitleAnchor({
          ...settled,
          anchor,
          titleChanged: true,
          layoutOffset: 80,
        }),
      ).toBe(anchor);
    }
  });
});
