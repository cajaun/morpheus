import { useMemo } from "react";
import { useSharedValue } from "react-native-reanimated";
import type { Measured, Point } from "./track";

// collects what each step reports once it is laid out
export const useMeasured = (count: number) => {
  const measured = useSharedValue<Measured>({
    heights: Array.from({ length: count }, () => 0),
    overHeights: [],
    overTaps: [],
    taps: [],
  });

  return useMemo(() => {
    const set =
      (key: "heights" | "overHeights") => (index: number, height: number) =>
        measured.modify((value) => {
          "worklet";
          value[key][index] = height;

          return value;
        });
    const setTap =
      (key: "taps" | "overTaps") => (index: number, point: Point) =>
        measured.modify((value) => {
          "worklet";
          value[key][index] = point;

          return value;
        });

    return {
      measured,
      onHeight: set("heights"),
      onOverHeight: set("overHeights"),
      onOverTap: setTap("overTaps"),
      onTap: setTap("taps"),
    };
  }, [measured]);
};
