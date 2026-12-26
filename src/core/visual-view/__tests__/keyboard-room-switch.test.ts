import { describe, expect, it } from "@jest/globals";
import { createTrayKeyboardRoomSwitch } from "../keyboard-room-switch";

const read = (node: unknown) =>
  (node as { __getValue: () => number }).__getValue();

describe("the keyboard room switch", () => {
  it("carries both numbers on one value", () => {
    const roomSwitch = createTrayKeyboardRoomSwitch();
    expect([read(roomSwitch.room), read(roomSwitch.back)]).toEqual([0, 0]);

    [
      [388, 277],
      [-388, -277],
      [0, -1],
      [-1, 0],
      // many trips
      [388, 277000],
    ].forEach(([room, back]) => {
      roomSwitch.set(room!, back!);
      expect(read(roomSwitch.room)).toBe(room);
      expect(read(roomSwitch.back)).toBe(back);
    });
  });
});
