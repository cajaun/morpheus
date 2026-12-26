import { createContext, type RefObject, useContext } from "react";
import type { View } from "react-native";
import type { SharedValue } from "react-native-reanimated";
import type { Point } from "./track";

export type Drawing = {
  clock: SharedValue<number>;
  number: number;
  frameRef: RefObject<View | null>;
  onTap: (point: Point) => void;
};

export const DrawingContext = createContext<Drawing | null>(null);

export const useDrawing = () => {
  const drawing = useContext(DrawingContext);

  if (!drawing) {
    throw new Error("Skeleton shapes belong in a step's body");
  }

  return drawing;
};
