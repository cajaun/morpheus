import { useCallback } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import Animated from "react-native-reanimated";
import { createMorphExiting } from "../../step-content/morph-animations";
import {
  useTrayContentMotionDirection,
  useTrayContentSlide,
} from "../transition-motion-direction";
import { useTrayTransitionStart } from "../transition-start";
import { useStepFooterState } from "./placement-store";
import { styles } from "./styles";
import { TrayStepFooterBody } from "./footer-body";

// every content layer renders a slot and only the host draws
export const TrayContentFooterSlot = ({ trayId }: { trayId: string }) => {
  const { state } = useStepFooterState();

  if (
    state.placement !== "content" ||
    state.key == null ||
    state.hostTrayId !== trayId
  ) {
    return null;
  }

  return (
    <View style={styles.contentSlot} pointerEvents="box-none">
      <TrayStepFooterBody state={state} inContent />
    </View>
  );
};

// an exiting footer starts where its step's content ends
export const useStepFooterLayerRecorder = () => {
  const { store } = useStepFooterState();

  return useCallback(
    (trayId: string) => (event: LayoutChangeEvent) => {
      const { y, height } = event.nativeEvent.layout;
      store?.recordContentHeight(trayId, y + height);
    },
    [store],
  );
};

// leaves on the outgoing content's exit clock
export const TrayExitingFooterSlot = ({
  fullScreenBoundaryExit,
}: {
  fullScreenBoundaryExit: boolean;
}) => {
  const { store, state } = useStepFooterState();
  const transitionStart = useTrayTransitionStart();
  const motionDirection = useTrayContentMotionDirection();
  const slide = useTrayContentSlide();
  const exiting = state.exiting;

  if (exiting === null) {
    return null;
  }

  const top = store?.getContentHeight(exiting.hostTrayId);

  if (top === undefined) {
    return null;
  }

  return (
    <Animated.View
      key={`${exiting.key}:${exiting.generation}`}
      style={[styles.exitingSlot, { top }]}
      pointerEvents="none"
      // the content's exit runs as this copy's entrance so both leave on one clock
      entering={createMorphExiting(
        false,
        fullScreenBoundaryExit,
        transitionStart,
        motionDirection,
        slide,
      )}
    >
      <TrayStepFooterBody state={exiting} inContent reports={false} />
    </Animated.View>
  );
};
