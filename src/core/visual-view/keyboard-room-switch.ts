// packs the room and the offset that takes it back in one native value
import { createContext, useState } from "react";
import { Animated as RNAnimated } from "react-native";

// the offset is counted in steps of this and the room is the remainder
const ROOMS = 2048;
const NO_CHANGE = ROOMS / 2;

export type TrayKeyboardRoomSwitch = {
  // added to the sheet's room above the keyboard
  room: RNAnimated.AnimatedNode;
  // added to the sheet's own offset
  back: RNAnimated.AnimatedNode;
  // whole points only
  set: (room: number, back: number) => void;
};

export const createTrayKeyboardRoomSwitch = (): TrayKeyboardRoomSwitch => {
  const value = new RNAnimated.Value(NO_CHANGE);
  const room = RNAnimated.modulo(value, ROOMS);

  return {
    room: RNAnimated.subtract(room, NO_CHANGE),
    back: RNAnimated.multiply(RNAnimated.subtract(value, room), 1 / ROOMS),
    set: (nextRoom, back) =>
      value.setValue(back * ROOMS + nextRoom + NO_CHANGE),
  };
};

export const TrayKeyboardRoomSwitchContext =
  createContext<TrayKeyboardRoomSwitch | null>(null);

export const useTrayKeyboardRoomSwitch = () => {
  const [roomSwitch] = useState(createTrayKeyboardRoomSwitch);

  return roomSwitch;
};
