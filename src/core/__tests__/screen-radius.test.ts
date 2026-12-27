// the tray follows the corners of the screen it is on
import { describe, expect, it } from "@jest/globals";
import { getTrayRadius, HORIZONTAL_MARGIN } from "../constants/sheet";
import { getScreenRadius } from "../constants/screen-radius";

const phone = (
  width: number,
  height: number,
  safeAreaTop: number,
  scale = 3,
) => ({
  width,
  height,
  scale,
  isPad: false,
  safeAreaTop,
  safeAreaBottom: 34,
});

describe("screen radius", () => {
  it.each([
    ["iPhone X, Xs, 11 Pro", phone(375, 812, 44), 39],
    ["iPhone Xs Max, 11 Pro Max", phone(414, 896, 44), 39],
    ["iPhone Xr, 11", phone(414, 896, 48, 2), 41.5],
    ["iPhone 12 mini, 13 mini", phone(375, 812, 50), 44],
    ["iPhone 12, 13 Pro, 14, 16e, 17e", phone(390, 844, 47), 47.33],
    ["iPhone 12 Pro Max, 14 Plus", phone(428, 926, 47), 53.33],
    ["iPhone 14 Pro, 15, 16", phone(393, 852, 59), 55],
    ["iPhone 14 Pro Max, 16 Plus", phone(430, 932, 59), 55],
    ["iPhone 16 Pro, 17, 17 Pro, 18 Pro", phone(402, 874, 62), 62],
    ["iPhone Air", phone(420, 912, 68), 62],
    ["iPhone 16 Pro Max, 17 Pro Max, 18 Pro Max", phone(440, 956, 62), 62],
  ])("matches the %s", (_, screen, radius) => {
    expect(getScreenRadius(screen)).toBe(radius);
    expect(getTrayRadius(getScreenRadius(screen))).toBe(
      radius - HORIZONTAL_MARGIN,
    );
  });

  it("reads the same radius on a phone held sideways", () => {
    expect(getScreenRadius(phone(844, 390, 0))).toBe(47.33);
  });

  it("tells an iPad with a home button from one without", () => {
    const pad = { ...phone(834, 1194, 24, 2), isPad: true };

    expect(getScreenRadius({ ...pad, safeAreaBottom: 20 })).toBe(18);
    expect(getScreenRadius({ ...pad, safeAreaBottom: 0 })).toBeUndefined();
  });

  it("falls back on a screen it does not know", () => {
    expect(getScreenRadius(phone(375, 667, 20, 2))).toBeUndefined();
    expect(getTrayRadius(undefined)).toBe(40);
  });

  it("falls back on the iPhone Duo since its corners differ", () => {
    expect(getScreenRadius(phone(466, 678, 0))).toBeUndefined();
    expect(getScreenRadius(phone(669, 951, 82))).toBeUndefined();
  });
});
