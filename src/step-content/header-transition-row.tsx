import React, { useRef, useState } from "react";
import {
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useTrayTransitionStart } from "../core/transition-start";
import { useOptionalTrayMorphProgress } from "../core/tray-morph-progress";
import {
  type TrayHeaderTransitionValue,
  useTrayHeaderTransition,
} from "../primitives/header-transition-context";
import {
  TRAY_HEADER_CLOSE_BUTTON_SIZE,
  TRAY_HEADER_CONTENT_HEIGHT,
} from "../core/constants";
import { type TrayStepContentProps } from "./types";
import { TrayStepContent } from "./step-content";
import {
  type TrayTitleAnchor,
  resolveTitleAnchor,
  resolveCenteredTitleOffset,
  resolveSettledTitleStartWidth,
  resolveTitleSlide,
} from "./header-title-motion";

export type TrayHeaderTransitionRowProps = {
  title: React.ReactNode;
  left?: React.ReactNode;
  right?: React.ReactNode;
  transition: TrayHeaderTransitionValue;
  style?: StyleProp<ViewStyle>;
  className?: string;
};

// header motion is a step-content participant on the same lifecycle as the incoming body
export const TrayHeaderTransitionRowImpl: React.FC<
  TrayHeaderTransitionRowProps
> = ({ title, left, right, transition, style, className }) => {
  const morphProgress = useOptionalTrayMorphProgress();
  const rowWidth = useSharedValue(0);
  const titleStartWidth = useSharedValue(0);
  const titleWidth = useSharedValue(0);
  const centered = left != null;
  const [slide, setSlide] = useState({
    stepKey: transition.stepKey,
    centered,
    sourceCentered: centered,
  });
  // kept for the whole step because one that renders again on its way still slides from where it started
  const nextSlide = resolveTitleSlide(slide, transition.stepKey, centered);

  if (nextSlide !== slide) {
    setSlide(nextSlide);
  }

  const { sourceCentered } = nextSlide;
  const measuredWidthsRef = useRef({ row: 0, title: 0 });
  const [mountedStepKey] = useState(transition.stepKey);
  const [anchor, setAnchor] = useState<TrayTitleAnchor>(
    centered ? "center" : 0,
  );
  const nextAnchor = resolveTitleAnchor({
    anchor,
    titleChanged: transition.stepKey !== mountedStepKey,
    centered,
    layoutOffset: resolveCenteredTitleOffset(
      measuredWidthsRef.current.row,
      measuredWidthsRef.current.title,
    ),
  });

  if (nextAnchor !== anchor) {
    // pinned in the commit that brings the new title
    setAnchor(nextAnchor);
  }

  const leftIdentity = resolveHeaderActionIdentity(left);
  const rightIdentity = resolveHeaderActionIdentity(right);
  const actionTransitionKey = `${left == null ? "none" : (leftIdentity ?? "left")}:${right == null ? "none" : (rightIdentity ?? "right")}`;

  // keep the slide's source width equal to the on-screen width when a transition settles or restarts
  useAnimatedReaction(
    () => [morphProgress?.value ?? 1, titleWidth.value],
    (current, previous) => {
      const progress = current[0]!;
      const nextStartWidth = resolveSettledTitleStartWidth(
        progress,
        previous ? previous[0]! : null,
        titleStartWidth.value,
        current[1]!,
        previous ? previous[1]! : current[1]!,
      );

      if (nextStartWidth !== titleStartWidth.value) {
        titleStartWidth.value = nextStartWidth;
      }
    },
    [morphProgress],
  );

  const titlePositionStyle = useAnimatedStyle(() => {
    if (nextAnchor === "center") {
      return { transform: [{ translateX: 0 }] };
    }

    const progress = morphProgress?.value ?? 1;
    const startWidth = titleStartWidth.value || titleWidth.value;
    const endWidth = titleWidth.value;
    const startOffset = sourceCentered
      ? resolveCenteredTitleOffset(rowWidth.value, startWidth)
      : 0;
    const endOffset = centered
      ? resolveCenteredTitleOffset(rowWidth.value, endWidth)
      : 0;

    return {
      transform: [
        {
          translateX:
            interpolate(progress, [0, 1], [startOffset, endOffset]) -
            nextAnchor,
        },
      ],
    };
  });

  const handleRowLayout = (event: LayoutChangeEvent) => {
    measuredWidthsRef.current.row = event.nativeEvent.layout.width;
    rowWidth.value = event.nativeEvent.layout.width;
  };

  const handleTitleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    measuredWidthsRef.current.title = nextWidth;

    if (Math.abs(nextWidth - titleWidth.value) < 0.5) {
      return;
    }

    titleStartWidth.value = titleWidth.value || nextWidth;
    titleWidth.value = nextWidth;
  };

  // static rows stay plain views because only the title and content layers animate
  return (
    <View
      collapsable={false}
      className={className}
      style={[
        headerMotionStyles.headerRow,
        headerMotionStyles.animatedHeaderRow,
        style,
      ]}
      onLayout={handleRowLayout}
    >
      <View
        collapsable={false}
        pointerEvents="none"
        style={headerMotionStyles.titleViewport}
      >
        <Animated.View
          onLayout={handleTitleLayout}
          style={[
            headerMotionStyles.titleLayer,
            nextAnchor === "center"
              ? headerMotionStyles.titleLayerCentered
              : { left: nextAnchor },
            titlePositionStyle,
          ]}
        >
          <TrayHeaderTransitionLayer
            stepKey={`${transition.stepKey}-header-title`}
            transition={transition}
          >
            {title}
          </TrayHeaderTransitionLayer>
        </Animated.View>
      </View>

      <TrayHeaderTransitionLayer
        stepKey={`header-actions-${actionTransitionKey}`}
        transition={transition}
        style={headerMotionStyles.actionTransitionLayer}
        pointerEvents="box-none"
      >
        <View
          collapsable={false}
          pointerEvents={centered ? "auto" : "none"}
          style={headerMotionStyles.leadingControlSlot}
        >
          {left}
        </View>
        <View
          collapsable={false}
          pointerEvents={right != null ? "auto" : "none"}
          style={headerMotionStyles.trailingControlSlot}
        >
          {right}
        </View>
      </TrayHeaderTransitionLayer>
    </View>
  );
};

// reads its own transition so the row skips renders for a hidden header
export const TrayHeaderTransitionLayer = ({
  stepKey,
  transition: fallbackTransition,
  style,
  pointerEvents,
  children,
}: {
  stepKey: string;
  transition: TrayHeaderTransitionValue;
  style?: StyleProp<ViewStyle>;
  pointerEvents?: TrayStepContentProps["pointerEvents"];
  children: React.ReactNode;
}) => {
  const transitionStart = useTrayTransitionStart();
  // read the transition from context because the row skips renders when these flags change
  const transition = useTrayHeaderTransition() ?? fallbackTransition;
  const wholeHeaderBoundaryAnimation =
    transition.fullScreenBoundaryExit &&
    transitionStart?.fullScreenChanged === true;

  return (
    <TrayStepContent
      stepKey={stepKey}
      scale={false}
      fullScreenBoundaryExit={transition.fullScreenBoundaryExit}
      skipEntering={transition.skipEntering || wholeHeaderBoundaryAnimation}
      skipExiting={wholeHeaderBoundaryAnimation}
      style={style}
      pointerEvents={pointerEvents}
    >
      {children}
    </TrayStepContent>
  );
};

export const areTrayHeaderTransitionRowPropsEqual = (
  previous: TrayHeaderTransitionRowProps,
  next: TrayHeaderTransitionRowProps,
) =>
  previous.title === next.title &&
  previous.left === next.left &&
  previous.right === next.right &&
  previous.style === next.style &&
  previous.className === next.className &&
  // the layers read the flags so a flag change skips the animated title
  previous.transition.stepKey === next.transition.stepKey;

// keep the participant mounted when the shell recreates actions with unchanged inputs
export const TrayHeaderTransitionRow = React.memo(
  TrayHeaderTransitionRowImpl,
  areTrayHeaderTransitionRowPropsEqual,
);

TrayHeaderTransitionRow.displayName = "TrayHeaderTransitionRow";

export const resolveHeaderActionIdentity = (
  action: React.ReactNode,
): string | null => {
  if (!React.isValidElement(action)) {
    return action == null ? null : "anonymous-action";
  }

  if (action.key != null) {
    return String(action.key);
  }

  const actionType = action.type as { displayName?: string; name?: string };
  return actionType.displayName ?? actionType.name ?? "anonymous-action";
};

export const headerMotionStyles = StyleSheet.create({
  headerRow: {
    height: TRAY_HEADER_CONTENT_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  animatedHeaderRow: {
    position: "relative",
  },
  actionTransitionLayer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  titleViewport: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: "center",
    overflow: "visible",
  },
  titleLayer: {
    alignSelf: "flex-start",
    height: "100%",
    justifyContent: "center",
  },
  titleLayerCentered: {
    alignSelf: "center",
  },
  leadingControlSlot: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: TRAY_HEADER_CLOSE_BUTTON_SIZE,
    zIndex: 2,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  trailingControlSlot: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 0,
    width: TRAY_HEADER_CLOSE_BUTTON_SIZE,
    zIndex: 2,
    alignItems: "flex-end",
    justifyContent: "center",
  },
});
