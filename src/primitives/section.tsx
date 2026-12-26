import React from "react";
import {
  View,
  StyleSheet,
  Dimensions,
  StyleProp,
  ViewStyle,
  type ColorValue,
  type ScrollView,
} from "react-native";
import {
  TRAY_FOOTER_PADDING_TOP,
  TRAY_ITEM_GAP,
  TRAY_SECTION_ACTION_GAP,
  TRAY_SECTION_ACTION_PADDING_BOTTOM,
  TRAY_SECTION_PADDING_BOTTOM,
  TRAY_SECTION_PADDING_TOP,
} from "../core/constants";
import { useTrayStepOptions } from "../runtime/tray-context";
import { TrayScrollView } from "./tray-scroll-view";

const SCREEN_HEIGHT = Dimensions.get("window").height;

type TraySectionProps = {
  children: React.ReactNode;
  scrollable?: boolean;
  withAction?: boolean;
  maxHeight?: number | `${number}%`;
  maxHeightRatio?: number;
  // the color scrolled content dissolves into at the top edge, the step's footer color by default
  fadeColor?: ColorValue;
  // the scroll view of a scrollable section
  scrollRef?: React.Ref<ScrollView>;

  style?: StyleProp<ViewStyle>;
  className?: string;
  contentContainerStyle?: StyleProp<ViewStyle>;
  contentClassName?: string;
};

// section height accepts several authoring styles and resolves to one layout unit
const resolveHeight = (
  maxHeight?: number | `${number}%`,
  maxHeightRatio?: number,
) => {
  // explicit ratios win because they capture intent across device sizes
  if (typeof maxHeightRatio === "number") {
    return SCREEN_HEIGHT * maxHeightRatio;
  }

  // the fallback accepts ratios, pixels and percent strings
  if (maxHeight !== undefined) {
    if (typeof maxHeight === "number") {
      // values at or below one are screen ratios
      if (maxHeight <= 1) return SCREEN_HEIGHT * maxHeight;

      // larger numbers are pixel caps
      return maxHeight;
    }

    if (typeof maxHeight === "string" && maxHeight.endsWith("%")) {
      const percent = parseFloat(maxHeight) / 100;
      return SCREEN_HEIGHT * percent;
    }
  }

  return undefined;
};

// the authored padding under a list's last row, before the room it needs to clear the footer
const resolvePaddingBottom = (
  style: StyleProp<ViewStyle>,
  withAction: boolean,
) => {
  const { paddingBottom, paddingVertical, padding } =
    StyleSheet.flatten(style) ?? {};
  const authored = paddingBottom ?? paddingVertical ?? padding;

  return typeof authored === "number"
    ? authored
    : withAction
      ? TRAY_SECTION_ACTION_PADDING_BOTTOM
      : 0;
};

// one primitive for static and scrollable sections keeps step markup uniform
export const TraySection: React.FC<TraySectionProps> = ({
  children,
  scrollable = false,
  withAction = false,

  maxHeight,
  maxHeightRatio,
  fadeColor,
  scrollRef,

  style,
  className,
  contentContainerStyle,
  contentClassName,
}) => {
  const height = resolveHeight(maxHeight, maxHeightRatio);
  const { hasFooter, fullScreen, footerStyle } = useTrayStepOptions();
  const footerColor = StyleSheet.flatten(footerStyle)?.backgroundColor;
  // a sheet's footer dissolves content into its color, so a list scrolls on beneath it
  const runsUnderFooter = hasFooter && !fullScreen && footerColor != null;
  const sectionChildren = withAction ? React.Children.toArray(children) : [];
  const actionChild = sectionChildren[sectionChildren.length - 1];
  const contentChildren = withAction ? (
    <>
      {sectionChildren.slice(0, -1)}
      {actionChild !== undefined ? (
        <View
          style={[
            styles.actionSlot,
            sectionChildren.length > 1
              ? styles.actionSlotWithPreviousContent
              : styles.actionSlotWithoutPreviousContent,
          ]}
        >
          {actionChild}
        </View>
      ) : null}
    </>
  ) : (
    children
  );

  if (scrollable) {
    return (
      // without an authored height a sheet grows with its content until the tray's own limit, then the section scrolls
      <View
        style={[
          height !== undefined
            ? { height }
            : fullScreen
              ? { height: SCREEN_HEIGHT * 0.7 }
              : styles.fittedSection,
          runsUnderFooter && styles.underFooterSection,
          style,
        ]}
        className={className}
      >
        <TrayScrollView
          style={
            height === undefined && !fullScreen
              ? styles.fittedScrollView
              : styles.scrollView
          }
          contentContainerStyle={[
            styles.scrollContent,
            hasFooter && styles.footerAwareSection,
            withAction && styles.actionAwareSection,
            contentContainerStyle,
            runsUnderFooter && {
              paddingBottom:
                resolvePaddingBottom(contentContainerStyle, withAction) +
                TRAY_FOOTER_PADDING_TOP,
            },
          ]}
          className={contentClassName}
          fadeColor={fadeColor ?? footerColor}
          scrollRef={scrollRef}
        >
          {contentChildren}
        </TrayScrollView>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.section,
        hasFooter && styles.footerAwareSection,
        withAction && styles.actionAwareSection,
        style,
      ]}
      className={className}
    >
      {/* static sections keep intrinsic height so the shell measures them */}
      {contentChildren}
    </View>
  );
};

const styles = StyleSheet.create({
  fittedSection: {
    flexShrink: 1,
  },
  underFooterSection: {
    marginBottom: -TRAY_FOOTER_PADDING_TOP,
  },
  fittedScrollView: {
    flexGrow: 0,
    flexShrink: 1,
  },
  section: {
    flexShrink: 1,
    gap: TRAY_ITEM_GAP,
    paddingTop: TRAY_SECTION_PADDING_TOP,
    paddingBottom: TRAY_SECTION_PADDING_BOTTOM,
  },
  footerAwareSection: {
    // the footer owns the 16pt gap between content and button
    paddingBottom: 0,
  },
  actionAwareSection: {
    paddingBottom: TRAY_SECTION_ACTION_PADDING_BOTTOM,
  },
  actionSlot: {
    width: "100%",
  },
  actionSlotWithPreviousContent: {
    // the base section gap is 16pt, 12pt more reaches the footer's 28pt action gap
    marginTop: TRAY_SECTION_ACTION_GAP - TRAY_ITEM_GAP,
  },
  actionSlotWithoutPreviousContent: {
    // the base section top padding is 24pt, 4pt more reaches the footer's 28pt action inset
    marginTop: TRAY_SECTION_ACTION_GAP - TRAY_SECTION_PADDING_TOP,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    gap: TRAY_ITEM_GAP,
    paddingTop: TRAY_SECTION_PADDING_TOP,
    paddingBottom: TRAY_SECTION_PADDING_BOTTOM,
    flexGrow: 1,
  },
});

TraySection.displayName = "TraySection";
