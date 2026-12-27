import { describe, expect, it } from "@jest/globals";
import { resolveTitleSlide } from "../step-content/header-title-motion";

describe("where a header title slides from", () => {
  const list = { stepKey: "list", centered: false, sourceCentered: false };

  it("starts from the side of the step before", () => {
    expect(resolveTitleSlide(list, "detail", true).sourceCentered).toBe(false);
  });

  it("keeps its start when the step renders again on its way", () => {
    const detail = resolveTitleSlide(list, "detail", true);

    expect(resolveTitleSlide(detail, "detail", true)).toBe(detail);
  });

  it("stays in the center between two centered titles", () => {
    const detail = resolveTitleSlide(list, "detail", true);

    expect(resolveTitleSlide(detail, "rules", true).sourceCentered).toBe(true);
  });
});
