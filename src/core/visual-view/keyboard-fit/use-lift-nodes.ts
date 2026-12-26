import { useMemo } from "react";
import { Animated as RNAnimated } from "react-native";
import { SCREEN_HEIGHT, TRAY_KEYBOARD_GAP } from "../../constants";
import type { TrayKeyboardLiftSwitch } from "../keyboard-lift-switch";
import type { useTrayKeyboardMotion } from "../keyboard-motion";
import type { TrayKeyboardRoomSwitch } from "../keyboard-room-switch";
import type { TrayKeyboardStepHold } from "../keyboard-step-hold";

// the clip rests outside the sheet's rounded edge so the two never draw the same corner twice
const CLIP_REST_DROP = 1;

type LiftNodesParams = {
  motion: Pick<ReturnType<typeof useTrayKeyboardMotion>, "height" | "progress">;
  room: RNAnimated.Value;
  roomSwitch: TrayKeyboardRoomSwitch;
  liftSwitch: TrayKeyboardLiftSwitch | null;
  clipKept: RNAnimated.Value;
  stepHold: TrayKeyboardStepHold | null;
  follows: boolean;
};

// every offset around the sheet as native nodes that keep their identity through a switch
export const useTrayKeyboardLiftNodes = ({
  motion: { height, progress },
  room,
  roomSwitch,
  liftSwitch,
  clipKept,
  stepHold,
  follows,
}: LiftNodesParams) => {
  const sheetShare = liftSwitch?.sheet;
  // new nodes would leave the sheet standing where it was until they reach native
  const holdsBack = sheetShare ? true : follows;
  const nodes = useMemo(() => {
    // the sheet keeps only its room of the lift so the top edge glides to its limit
    const lift = RNAnimated.add(
      RNAnimated.multiply(height, -1),
      RNAnimated.multiply(progress, -TRAY_KEYBOARD_GAP),
    );
    const heldBack = RNAnimated.subtract(
      lift,
      RNAnimated.multiply(
        progress,
        RNAnimated.add(
          room,
          roomSwitch.room as RNAnimated.AnimatedInterpolation<number>,
        ),
      ),
    ).interpolate({
      inputRange: [0, SCREEN_HEIGHT],
      outputRange: [0, SCREEN_HEIGHT],
      extrapolateLeft: "clamp",
      extrapolateRight: "extend",
    });
    // ios animates each view from rest to raised so a step partway would be smoothed over the travel
    const clipDrop = progress.interpolate({
      inputRange: [0, 1],
      outputRange: [CLIP_REST_DROP, 0],
    });

    return {
      heldBack: sheetShare
        ? (RNAnimated.multiply(
            heldBack,
            sheetShare as RNAnimated.AnimatedInterpolation<number>,
          ) as unknown as RNAnimated.AnimatedInterpolation<number>)
        : holdsBack
          ? heldBack
          : heldBack.interpolate({ inputRange: [0, 1], outputRange: [0, 0] }),
      clipDrop,
    };
  }, [height, holdsBack, progress, room, roomSwitch, sheetShare]);
  const clipMoves = useMemo(() => {
    const drop = liftSwitch
      ? RNAnimated.add(
          nodes.clipDrop,
          RNAnimated.subtract(
            liftSwitch.clipKept as RNAnimated.AnimatedInterpolation<number>,
            clipKept,
          ),
        )
      : nodes.clipDrop;

    return { drop, rise: RNAnimated.multiply(drop, -1) };
  }, [clipKept, liftSwitch, nodes]);
  const stepOffset = useMemo(
    () =>
      stepHold
        ? RNAnimated.add(
            RNAnimated.multiply(stepHold.up, progress),
            RNAnimated.multiply(
              stepHold.down,
              RNAnimated.subtract(1, progress),
            ),
          )
        : null,
    [progress, stepHold?.down, stepHold?.up], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const contentOffset = useMemo(
    () =>
      stepHold
        ? RNAnimated.add(
            RNAnimated.multiply(stepHold.contentUp, progress),
            RNAnimated.multiply(
              stepHold.contentDown,
              RNAnimated.subtract(1, progress),
            ),
          )
        : null,
    [progress, stepHold?.contentDown, stepHold?.contentUp], // eslint-disable-line react-hooks/exhaustive-deps
  );

  return { heldBack: nodes.heldBack, clipMoves, stepOffset, contentOffset };
};
