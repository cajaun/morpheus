import { useCallback, useContext, useMemo, useRef } from "react";
import {
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from "react-native";
import Animated from "react-native-reanimated";
import { measureTrayNode } from "../measure-node";
import { splitFooterBackdrop, TrayFooterBackdrop } from "../footer-backdrop";
import {
  TrayStepFooterMetricsContext,
  TrayStepFooterFrameStyleContext,
} from "./contexts";
import {
  TrayStepFooterStoreContext,
  type TrayStepFooterExiting,
} from "./placement-store";
import {
  useProfiledTrayEffect,
  useProfiledTrayLayoutEffect,
} from "../../telemetry/tray-layout-effect-profiler";
import { styles } from "./styles";

export const useFooterReport = () => {
  const metrics = useContext(TrayStepFooterMetricsContext);

  return useCallback(
    (height: number) => {
      if (!metrics || !Number.isFinite(height)) {
        return false;
      }

      const next = Math.max(0, height);

      if (Math.abs(next - metrics.heightRef.current) < 0.5) {
        return false;
      }

      metrics.heightRef.current = next;
      metrics.height.value = next;
      return true;
    },
    [metrics],
  );
};

// the body reports its height in the commit that shows it
type TrayStepFooterBodyFooter = Pick<
  TrayStepFooterExiting,
  "node" | "style"
> & { key: string | null };

export const TrayStepFooterBody = ({
  state,
  inContent,
  reports = true,
}: {
  state: TrayStepFooterBodyFooter;
  inContent: boolean;
  // the next step owns the reserve so an exiting copy never sets it
  reports?: boolean;
}) => {
  const metrics = useContext(TrayStepFooterMetricsContext);
  const frameStyle = useContext(TrayStepFooterFrameStyleContext);
  const report = useFooterReport();
  const nodeRef = useRef<View>(null);
  const keyRef = useRef(state.key);
  keyRef.current = state.key;

  useProfiledTrayLayoutEffect(
    "core/step-footer#2",
    () => {
      if (!reports) {
        return;
      }

      measureTrayNode(nodeRef.current, (_x, _y, _width, height) => {
        if (height > 0) {
          report(height);
        }
      });
    },
    [report, reports, state.key, state.node],
  );

  // an entering footer holds its pin while touched so the tap ends on the button it began on
  const store = useContext(TrayStepFooterStoreContext);
  const holdsPin = inContent && reports && store != null;
  const releasePinRef = useRef<(() => void) | null>(null);
  const releasePin = useCallback(() => {
    releasePinRef.current?.();
    releasePinRef.current = null;
  }, []);

  useProfiledTrayEffect("core/step-footer.releasePin", () => releasePin, [
    releasePin,
  ]);

  const touchHandlers = useMemo(() => {
    if (!holdsPin) {
      return null;
    }

    return {
      onTouchStart: () => {
        // take the new hold before dropping an old one so the footer never pins under a finger
        const previous = releasePinRef.current;
        releasePinRef.current = store!.holdPin();
        previous?.();
      },
      onTouchEnd: (event: GestureResponderEvent) => {
        if (event.nativeEvent.touches.length === 0) {
          releasePin();
        }
      },
      // a gesture handler can cancel react native's touches while a finger is still down
    };
  }, [holdsPin, releasePin, store]);

  const key = state.key;
  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (!reports || key !== keyRef.current) {
        return;
      }

      if (report(event.nativeEvent.layout.height)) {
        metrics?.remeasureContentRef.current?.();
      }
    },
    [key, metrics, report, reports],
  );

  const { backdropColor, style: bodyStyle } = useMemo(
    () => splitFooterBackdrop(state.style),
    [state.style],
  );

  return (
    <View
      ref={nodeRef}
      collapsable={false}
      onLayout={handleLayout}
      {...touchHandlers}
      style={[
        styles.body,
        inContent ? styles.bodyInContent : styles.bodyPinned,
        bodyStyle,
      ]}
      pointerEvents="box-none"
    >
      <Animated.View style={frameStyle}>
        {inContent ? <TrayFooterBackdrop color={backdropColor} /> : null}
        {state.node}
      </Animated.View>
    </View>
  );
};
