import { describe, expect, it } from "@jest/globals";
import { resolveSettledTitleStartWidth } from "../tray-step-content";

// the title slides from the on-screen width to the new title's width
describe("resolveSettledTitleStartWidth", () => {
  it("adopts the on-screen width once a transition settles", () => {
    expect(resolveSettledTitleStartWidth(1, 0.9, 120, 130)).toBe(130);
  });

  it("adopts the on-screen width when the clock restarts for a new step", () => {
    // three to two starts before two measures
    expect(resolveSettledTitleStartWidth(0, 1, 120, 130)).toBe(130);
  });

  it("slides from the previous frame's width when the new title arrives with the reset", () => {
    expect(resolveSettledTitleStartWidth(0, 1, 177, 177, 157)).toBe(157);
  });

  it("keeps the measured source width while a transition is running", () => {
    expect(resolveSettledTitleStartWidth(0.4, 0.3, 130, 110)).toBe(130);
  });

  it("leaves the first sample alone", () => {
    expect(resolveSettledTitleStartWidth(0, null, 0, 0)).toBe(0);
  });
});
