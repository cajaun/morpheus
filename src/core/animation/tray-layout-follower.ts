import {
  Easing,
  LinearTransition,
  type AnimationObject,
  type LayoutAnimationFunction,
} from "react-native-reanimated";
import { MORPH_LAYOUT_DURATION, SHEET_EASING_POINTS } from "../constants";
import { withTrayTransitionStart } from "../transition-start";
import { withTrayKeyboardFollow } from "./with-tray-keyboard-follow";
import { holdsTrayHeightForKeyboard } from "./tray-keyboard-journey";
import { withTrayKeyboardHold } from "./with-tray-keyboard-hold";
import { type TrayLayoutTransitionParams } from "./tray-layout";
import { followsKeyboard } from "./follows-keyboard";

type TrayLayoutFollowerParams = Pick<
  TrayLayoutTransitionParams,
  | "transitionGeneration"
  | "transitionStartedAt"
  | "transitionStartedGeneration"
  | "transitionLayoutStartedGeneration"
  | "transitionCompletedGeneration"
  | "keyboardGate"
>;

// a follower holds the sheet's bottom edge on the same clock and never publishes the transition
export const createTrayLayoutFollowerTransition = ({
  transitionGeneration,
  transitionStartedAt,
  transitionStartedGeneration,
  transitionLayoutStartedGeneration,
  transitionCompletedGeneration,
  keyboardGate,
}: TrayLayoutFollowerParams) => {
  const buildTransition = LinearTransition.duration(MORPH_LAYOUT_DURATION)
    .easing(Easing.bezier(...SHEET_EASING_POINTS).factory())
    .build();

  const followerTransition: LayoutAnimationFunction = (values) => {
    "worklet";

    const animation = buildTransition(values);

    if (transitionGeneration <= 0) {
      return animation;
    }

    const geometryAnimations = animation.animations as unknown as Partial<
      Record<string, AnimationObject>
    >;
    // the follower moves on the same keyboard progress as the sheet it follows
    const keyboardDriven = followsKeyboard(keyboardGate, transitionGeneration);
    const holdsHeight = holdsTrayHeightForKeyboard(
      keyboardGate,
      transitionGeneration,
    );
    const geometry = [
      {
        key: "originY",
        source: values.currentOriginY,
        target: values.targetOriginY,
      },
      {
        key: "height",
        source: values.currentHeight,
        target: values.targetHeight,
      },
      {
        key: "originX",
        source: values.currentOriginX,
        target: values.targetOriginX,
      },
      { key: "width", source: values.currentWidth, target: values.targetWidth },
    ];

    for (const { key, source, target } of geometry) {
      const keyAnimation = geometryAnimations[key];

      if (keyAnimation === undefined || Math.abs(target - source) < 0.001) {
        continue;
      }

      const curveAnimation = keyboardDriven
        ? (withTrayKeyboardFollow(
            keyAnimation as unknown as number,
            source,
            target,
            keyboardGate,
          ) as unknown as AnimationObject)
        : keyAnimation;

      // runs from the shared clock start so a late first frame still lands on the sheet's curve
      const startedAnimation = withTrayTransitionStart(
        curveAnimation,
        transitionStartedGeneration,
        transitionStartedAt,
        transitionLayoutStartedGeneration,
        transitionCompletedGeneration,
        transitionGeneration,
        "outgoing",
        undefined,
        false,
        true,
      ) as unknown as AnimationObject;

      // the sheet around it stays put until the keyboard lands so this does too
      geometryAnimations[key] =
        holdsHeight && key === "originY"
          ? (withTrayKeyboardHold(
              startedAnimation as unknown as number,
              source,
              target,
              transitionGeneration,
              transitionStartedGeneration,
              transitionStartedAt,
              keyboardGate,
            ) as unknown as AnimationObject)
          : startedAnimation;
    }

    return animation;
  };

  return followerTransition;
};
