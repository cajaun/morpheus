import React, {
  useCallback,
  useContext,
  useImperativeHandle,
  useRef,
} from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  type ColorValue,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { TrayFooterFade } from "../core/footer-backdrop";
import { TrayKeyboardOverlapContext } from "../core/visual-view/keyboard-fit";
import { useProfiledTrayEffect } from "../telemetry/tray-layout-effect-profiler";

// the distance scrolled content takes to dissolve under whatever sits above it
export const TRAY_SCROLL_FADE_HEIGHT = 20;

// a scrolling section's list, dissolving at its top edge once scrolled and clearing the footer a keyboard raised over it
export const TrayScrollView = ({
  style,
  contentContainerStyle,
  className,
  fadeColor,
  scrollRef: forwardedRef,
  children,
}: {
  style: StyleProp<ViewStyle>;
  contentContainerStyle: StyleProp<ViewStyle>;
  className?: string;
  fadeColor?: ColorValue;
  scrollRef?: React.Ref<ScrollView>;
  children: React.ReactNode;
}) => {
  const overlap = useContext(TrayKeyboardOverlapContext);
  const scrollRef = useRef<ScrollView>(null);
  const offsetRef = useRef(0);
  const viewportRef = useRef(0);
  const contentRef = useRef(0);
  const scrolledRef = useRef(0);
  const scrolled = useSharedValue(0);
  const fadeStyle = useAnimatedStyle(
    () => ({ opacity: scrolled.value }),
    [scrolled],
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { y } = event.nativeEvent.contentOffset;
      const next = Math.min(1, Math.max(0, y / TRAY_SCROLL_FADE_HEIGHT));

      offsetRef.current = y;

      // past the fade's height nothing changes, so a long scroll writes nothing
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        scrolled.value = next;
      }
    },
    [scrolled],
  );
  const handleLayout = useCallback((event: LayoutChangeEvent) => {
    viewportRef.current = event.nativeEvent.layout.height;
  }, []);
  const handleContentSize = useCallback((_width: number, height: number) => {
    contentRef.current = height;
  }, []);

  useImperativeHandle(forwardedRef, () => scrollRef.current!, []);

  // the room under the last row goes away with the keyboard, a list resting in it comes back to its end
  useProfiledTrayEffect(
    "primitives/tray-scroll-view#1",
    () => {
      const end = Math.max(0, contentRef.current - viewportRef.current);

      if (overlap === 0 && offsetRef.current > end + 1) {
        scrollRef.current?.scrollTo({ y: end, animated: true });
      }
    },
    [overlap],
  );

  return (
    <>
      <ScrollView
        ref={scrollRef}
        style={style}
        contentContainerStyle={contentContainerStyle}
        className={className}
        contentInset={{ bottom: overlap }}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        onScroll={handleScroll}
        onLayout={handleLayout}
        onContentSizeChange={handleContentSize}
        showsVerticalScrollIndicator={false}
        bounces={true}
        overScrollMode="always"
        scrollEventThrottle={16}
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        // taps inside tray forms reach their controls before the keyboard dismisses
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      <TrayFooterFade
        color={fadeColor}
        direction="top"
        style={[styles.topFade, fadeStyle]}
      />
    </>
  );
};

const styles = StyleSheet.create({
  topFade: {
    top: 0,
    bottom: "auto",
    height: TRAY_SCROLL_FADE_HEIGHT,
    marginBottom: 0,
  },
});
