import { useContext, useMemo } from "react";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import {
  resolveFooterBackingHeight,
  splitFooterBackdrop,
  TrayFooterFade,
  TrayFooterTail,
} from "../footer-backdrop";
import { TraySheetBottomAnchor } from "../footer-backing";
import { TrayRevealedStepContent } from "../../tray-step-content";
import { TRAY_FOOTER_PADDING_TOP } from "../constants/sheet";
import {
  TrayStepFooterMetricsContext,
  TrayStepFooterMotionFlagsContext,
} from "./contexts";
import { useStepFooterState } from "./placement-store";
import { styles } from "./styles";

// drawn inside the sheet so its one rounded edge draws the corner
export const TrayStepFooterBacking = ({
  frameStyle,
}: {
  frameStyle: React.ComponentProps<typeof Animated.View>["style"];
}) => {
  const metrics = useContext(TrayStepFooterMetricsContext);
  const flags = useContext(TrayStepFooterMotionFlagsContext);
  const { state } = useStepFooterState();
  const { backdropColor } = useMemo(
    () => splitFooterBackdrop(state.style),
    [state.style],
  );
  const metricsHeight = metrics?.height;
  const heightStyle = useAnimatedStyle(
    () => ({
      height: resolveFooterBackingHeight(
        metricsHeight?.value ?? 0,
        TRAY_FOOTER_PADDING_TOP,
      ),
    }),
    [metricsHeight],
  );
  const shown =
    state.placement === "pinned" && state.key != null && backdropColor != null;

  // the anchor stays mounted so a leaving backing can run its exit
  return (
    <TraySheetBottomAnchor style={frameStyle}>
      {shown ? (
        <TrayRevealedStepContent
          key={state.key}
          stepKey={`footer-backing:${state.key}`}
          scale={false}
          skipEntering={flags.skipEntering || state.settled}
          skipExiting={state.exit === "withContent"}
          fullScreenBoundaryExit={flags.fullScreenBoundaryExit}
          pointerEvents="none"
          style={styles.backing}
        >
          <Animated.View
            style={[
              styles.backingFill,
              { backgroundColor: backdropColor },
              heightStyle,
            ]}
          >
            <TrayFooterFade color={backdropColor} />
            <TrayFooterTail color={backdropColor} />
          </Animated.View>
        </TrayRevealedStepContent>
      ) : null}
    </TraySheetBottomAnchor>
  );
};
