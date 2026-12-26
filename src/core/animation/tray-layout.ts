import {
  Easing,
  LinearTransition,
  withTiming,
  type AnimationObject,
  type LayoutAnimationFunction,
  type SharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { MORPH_LAYOUT_DURATION, SHEET_EASING_POINTS } from "../constants";
import {
  type TrayKeyboardGate,
  withTrayTransitionStart,
} from "../transition-start";
import { startTrayKeyboardRoomShift } from "./tray-keyboard-room";
import { withTrayLayoutProgress } from "./with-tray-layout-progress";
import { withTrayKeyboardFollow } from "./with-tray-keyboard-follow";
import {
  endTrayKeyboardJourney,
  holdsTrayHeightForKeyboard,
  startTrayKeyboardJourney,
  turnTrayKeyboardJourney,
  withTrayKeyboardHold,
} from "./with-tray-keyboard-hold";

// a step change armed on the keyboard gate moves the sheet on the keyboard's progress
const followsKeyboard = (
  keyboardGate: TrayKeyboardGate | undefined,
  transitionGeneration: number,
): keyboardGate is TrayKeyboardGate => {
  "worklet";

  return (
    keyboardGate !== undefined &&
    transitionGeneration > 0 &&
    keyboardGate.armedGeneration.value === transitionGeneration
  );
};

type TrayLayoutTransitionParams = {
  transitionGeneration: number;
  transitionStartedAt: SharedValue<number>;
  transitionStartedGeneration: SharedValue<number>;
  transitionLayoutStartedGeneration: SharedValue<number>;
  transitionCompletedGeneration: SharedValue<number>;
  morphProgress: SharedValue<number>;
  // the generation the tray last committed, an older layout stops writing morphProgress once a newer step owns it
  transitionGenerationValue?: SharedValue<number>;
  // armed for sheet steps that bring up or put away the keyboard
  keyboardGate?: TrayKeyboardGate;
  // a sheet step with the keyboard up at both ends
  keyboardStays?: boolean;
  onConfigure?: (configuredAt: number, transitionGeneration: number) => void;
  onStart?: (startedAt: number, transitionGeneration: number) => void;
  onComplete?: (finishedAt: number, transitionGeneration: number) => void;
};

type GeometryKey = "originY" | "height" | "width";
type GeometryAnimationMap = Partial<Record<GeometryKey, AnimationObject>>;

// every changing shell dimension runs on one native transition clock
export const createTrayLayoutTransition = ({
  transitionGeneration,
  transitionStartedAt,
  transitionStartedGeneration,
  transitionLayoutStartedGeneration,
  transitionCompletedGeneration,
  morphProgress,
  transitionGenerationValue,
  keyboardGate,
  keyboardStays = false,
  onConfigure,
  onStart,
  onComplete,
}: TrayLayoutTransitionParams) => {
  const transition = LinearTransition
    .duration(MORPH_LAYOUT_DURATION)
    .easing(Easing.bezier(...SHEET_EASING_POINTS).factory());

  const buildTransition = transition.build();
  const synchronizedTransition: LayoutAnimationFunction = (values) => {
    "worklet";

    if (onConfigure) {
      // configuration fires before the native animation starts so timing separates setup from motion
      scheduleOnRN(onConfigure, performance.now(), transitionGeneration);
    }

    startTrayKeyboardRoomShift(
      keyboardGate,
      {
        morphProgress,
        startedGeneration: transitionStartedGeneration,
        completedGeneration: transitionCompletedGeneration,
      },
      transitionGeneration,
      values.targetHeight,
      keyboardStays,
    );

    const hold = keyboardGate?.hold;
    const armedTarget =
      keyboardGate?.armedGeneration.value === transitionGeneration
        ? keyboardGate.armedTarget.value
        : null;
    const takesKeyboard = holdsTrayHeightForKeyboard(
      keyboardGate,
      transitionGeneration,
    );
    const turns =
      hold !== undefined &&
      hold.reportsFrames &&
      !takesKeyboard &&
      hold.journey.unfinished.value === 1;
    const unsettled = !hold
      ? 0
      : turns
        ? turnTrayKeyboardJourney(
            hold,
            armedTarget ?? hold.journey.heading.value,
          ).shift
        : hold.offset.value + hold.compensation.value;
    // cutting an earlier step short, its offset goes into the frame this one starts from, so nothing on screen moves
    const currentOriginY = values.currentOriginY + unsettled;
    const holdsHeight =
      Math.abs(values.targetOriginY - currentOriginY) >= 0.5 &&
      Math.abs(values.targetWidth - values.currentWidth) < 0.5 &&
      takesKeyboard;
    // back to the height it came from, the way back is the offset's alone
    const turnsInPlace =
      turns && Math.abs(values.targetOriginY - currentOriginY) < 0.5;
    const previousOffset = hold?.offset.value ?? 0;
    // the sheet stands on its bottom edge, so its top edge moves by all of the change
    const nextOffset = previousOffset + values.targetOriginY - currentOriginY;

    if (hold && turns) {
      hold.frameTop.value = -1;
      hold.journey.holdsFrame.value = 0;
      scheduleOnRN(hold.onTurned, previousOffset, hold.contentOffset.value);
    } else if (hold && Math.abs(unsettled) >= 0.001) {
      hold.compensation.value = -previousOffset;
      hold.contentCompensation.value = -hold.contentOffset.value;

      // a step that holds settles both when it lands, before that the keyboard may not have left yet
      if (!holdsHeight) {
        scheduleOnRN(
            hold.onSettled,
            previousOffset,
            hold.contentOffset.value,
          );
      }
    }

    if (hold && holdsHeight) {
      // the layout animation keeps this frame, not a boundary
      hold.frameTop.value = -1;
      startTrayKeyboardJourney(
        hold,
        keyboardGate.armedTarget.value,
        nextOffset,
        hold.contentOffset.value,
      );
      hold.offset.value = nextOffset;
    }

    // an armed keyboard step starts the keyboard now so its start signal opens the gate this layout waits on
    if (
      keyboardGate?.onLayoutReady &&
      transitionGeneration > 0 &&
      keyboardGate.armedGeneration.value === transitionGeneration
    ) {
      scheduleOnRN(
        keyboardGate.onLayoutReady,
        transitionGeneration,
        holdsHeight ? nextOffset : undefined,
      );
    }

    // fullscreen boundaries belong to useTrayBoundaryMotionState, native layout animation serves sheet changes
    const animation = buildTransition(values);
    const geometryAnimations = animation.animations as unknown as
      GeometryAnimationMap;

    const geometryCandidates = [
      {
        key: "originY" as const,
        source: currentOriginY,
        target: values.targetOriginY,
      },
      {
        key: "height" as const,
        source: values.currentHeight,
        target: values.targetHeight,
      },
      {
        key: "width" as const,
        source: values.currentWidth,
        target: values.targetWidth,
      },
    ];
    const geometryClock =
      geometryCandidates.find(
        ({ source, target }) => Math.abs(target - source) >= 0.001,
      ) ?? geometryCandidates[0];
    const keyboardDriven = followsKeyboard(keyboardGate, transitionGeneration);
    const geometryAnimation = geometryAnimations[geometryClock.key];

    if (geometryAnimation !== undefined) {
      // changing geometry joins one clock so the footer edge holds and the header morphs with the body
      for (const candidate of geometryCandidates) {
        const candidateAnimation = geometryAnimations[candidate.key];
        const isGeometryClock = candidate.key === geometryClock.key;
        const hasGeometryChange =
          Math.abs(candidate.target - candidate.source) >= 0.001;

        if (
          candidateAnimation === undefined ||
          (!isGeometryClock && !hasGeometryChange)
        ) {
          continue;
        }

        // a step that brings up or puts away the keyboard grows with the keyboard instead of beside it
        const curveAnimation = keyboardDriven
          ? (withTrayKeyboardFollow(
              candidateAnimation as unknown as number,
              candidate.source,
              candidate.target,
              keyboardGate,
            ) as unknown as AnimationObject)
          : candidateAnimation;
        // nothing in the frame moves on the way back in place, so the transition's progress reads the keyboard itself
        const progressAnimation = isGeometryClock
          ? withTrayLayoutProgress(
              (turnsInPlace && keyboardDriven
                ? withTrayKeyboardFollow(
                    withTiming(1, {
                      duration: MORPH_LAYOUT_DURATION,
                      easing: Easing.bezier(...SHEET_EASING_POINTS),
                    }),
                    0,
                    1,
                    keyboardGate,
                  )
                : curveAnimation) as unknown as number,
              morphProgress,
              turnsInPlace && keyboardDriven ? 0 : geometryClock.source,
              turnsInPlace && keyboardDriven ? 1 : geometryClock.target,
              transitionGeneration,
              transitionGenerationValue,
            )
          : curveAnimation;

        const startedAnimation =
          transitionGeneration > 0
            ? (withTrayTransitionStart(
                progressAnimation as unknown as AnimationObject,
                transitionStartedGeneration,
                transitionStartedAt,
                transitionLayoutStartedGeneration,
                transitionCompletedGeneration,
                transitionGeneration,
                "layout",
                isGeometryClock && onStart
                  ? (startedAt, callbackGeneration) => {
                      "worklet";
                      scheduleOnRN(onStart, startedAt, callbackGeneration);
                    }
                  : undefined,
                false,
                false,
                keyboardGate,
              ) as unknown as AnimationObject)
            : (progressAnimation as unknown as AnimationObject);

        geometryAnimations[candidate.key] =
          hold &&
          keyboardGate &&
          (holdsHeight || (turnsInPlace && keyboardDriven)) &&
          candidate.key !== "width"
            ? (withTrayKeyboardHold(
                startedAnimation as unknown as number,
                candidate.key === "originY"
                  ? currentOriginY
                  : Math.max(candidate.source, candidate.target),
                candidate.target,
                transitionGeneration,
                transitionStartedGeneration,
                transitionStartedAt,
                keyboardGate,
                candidate.key === "originY"
                  ? () => {
                      "worklet";
                      // the layout takes the distance over in the frame the offset gives it back
                      hold.compensation.value = -hold.offset.value;
                      endTrayKeyboardJourney(hold);
                      scheduleOnRN(
                        hold.onSettled,
                        hold.offset.value,
                        hold.contentOffset.value,
                      );
                    }
                  : undefined,
                candidate.key === "originY"
                  ? () => {
                      "worklet";
                      hold.offset.value = previousOffset;
                      endTrayKeyboardJourney(hold);
                      scheduleOnRN(
                        hold.onSettled,
                        previousOffset,
                        hold.contentOffset.value,
                      );
                    }
                  : undefined,
              ) as unknown as AnimationObject)
            : startedAnimation;
      }
    }

    return {
      ...animation,
      initialValues: { ...animation.initialValues, originY: currentOriginY },
      callback: (finished) => {
        const room = hold?.room;

        if (
          finished &&
          room !== undefined &&
          transitionGeneration > 0 &&
          room.generation.value === transitionGeneration
        ) {
          scheduleOnRN(room.onLanded);
        }

        if (finished && onComplete) {
          scheduleOnRN(
            onComplete,
            performance.now(),
            transitionGeneration,
          );
        }
      },
    };
  };

  return synchronizedTransition;
};

type TrayLayoutFollowerParams = Pick<
  TrayLayoutTransitionParams,
  | "transitionGeneration"
  | "transitionStartedAt"
  | "transitionStartedGeneration"
  | "transitionLayoutStartedGeneration"
  | "transitionCompletedGeneration"
  | "keyboardGate"
>;

// a view inside the sheet that holds the sheet's bottom edge, its frame moves on the sheet's curve from the moment the sheet's layout starts, joined to the same clock start, and it never publishes or completes the transition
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
      { key: "originY", source: values.currentOriginY, target: values.targetOriginY },
      { key: "height", source: values.currentHeight, target: values.targetHeight },
      { key: "originX", source: values.currentOriginX, target: values.targetOriginX },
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

      // waits for the sheet's layout to start, then runs from the shared clock start so a late first frame still lands on the sheet's curve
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

      // the sheet around it stays put until the keyboard lands, so this does too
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

type TrayLayoutWithoutResizeParams = {
  transitionGeneration: number;
  transitionStartedAt: SharedValue<number>;
  transitionStartedGeneration: SharedValue<number>;
  transitionLayoutStartedGeneration: SharedValue<number>;
  transitionCompletedGeneration: SharedValue<number>;
  morphProgress: SharedValue<number>;
  keyboardGate?: TrayKeyboardGate;
  onComplete?: (finishedAt: number, transitionGeneration: number) => void;
};

// a step at an unchanged height gets no native layout transition, so this participant opens the content barrier, starts and completes the clock on morphProgress with the sheet's duration and curve
export const startTrayLayoutWithoutResize = ({
  transitionGeneration,
  transitionStartedAt,
  transitionStartedGeneration,
  transitionLayoutStartedGeneration,
  transitionCompletedGeneration,
  morphProgress,
  keyboardGate,
  onComplete,
}: TrayLayoutWithoutResizeParams) => {
  if (
    transitionGeneration <= 0 ||
    transitionLayoutStartedGeneration.value >= transitionGeneration ||
    transitionCompletedGeneration.value >= transitionGeneration
  ) {
    return false;
  }

  if (
    keyboardGate?.onLayoutReady &&
    keyboardGate.armedGeneration.value === transitionGeneration
  ) {
    keyboardGate.onLayoutReady(transitionGeneration);
  }

  morphProgress.value = withTrayTransitionStart(
    withTiming(
      1,
      {
        duration: MORPH_LAYOUT_DURATION,
        easing: Easing.bezier(...SHEET_EASING_POINTS),
      },
      (finished) => {
        "worklet";

        if (finished && onComplete) {
          scheduleOnRN(onComplete, performance.now(), transitionGeneration);
        }
      },
    ),
    transitionStartedGeneration,
    transitionStartedAt,
    transitionLayoutStartedGeneration,
    transitionCompletedGeneration,
    transitionGeneration,
    "layout",
    undefined,
    false,
    false,
    keyboardGate,
  );

  return true;
};
