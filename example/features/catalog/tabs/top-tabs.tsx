import React, { FC } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import Animated, {
  interpolate,
  scrollTo,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedRef,
  useSharedValue,
} from "react-native-reanimated";
import { useDemoTheme } from "@/shared/theme/demo-theme";
import { TabIndicator } from "./tab-indicator";
import { TabItem } from "./tab-item";

export type TopTab = { label: string; value: number };

type Props = {
  tabs: readonly TopTab[];
  indexDecimal: SharedValue<number>;
  isPagerScrolling: SharedValue<boolean>;
  hasPagerInteraction: SharedValue<boolean>;
  onTabPress: (index: number) => void;
};

const TAB_BAR_OUTER_PADDING = 20;

export const TopTabs: FC<Props> = ({
  tabs,
  indexDecimal,
  isPagerScrolling,
  hasPagerInteraction,
  onTabPress,
}) => {
  const theme = useDemoTheme();
  const tabWidths = useSharedValue<number[]>(new Array(tabs.length).fill(0));
  const tabHeights = useSharedValue<number[]>(new Array(tabs.length).fill(0));
  const tabOffsets = useSharedValue<number[]>(new Array(tabs.length).fill(0));
  const measurementsReady = useSharedValue(false);
  const measuredTabs = React.useRef(new Set<number>());
  const barRef = useAnimatedRef<Animated.ScrollView>();
  const barWidth = useSharedValue(0);
  const contentWidth = useSharedValue(0);
  const indexes = tabs.map((_, index) => index);

  // the bar is wider than the screen, it moves with the pager and keeps the open tab near the middle
  useAnimatedReaction(
    () => {
      const room = contentWidth.value - barWidth.value;

      if (!measurementsReady.value || room <= 0) {
        return 0;
      }

      const middle = interpolate(
        indexDecimal.value,
        indexes,
        indexes.map(
          (index) =>
            TAB_BAR_OUTER_PADDING +
            (tabOffsets.value[index] ?? 0) +
            (tabWidths.value[index] ?? 0) / 2,
        ),
      );

      return Math.min(room, Math.max(0, middle - barWidth.value / 2));
    },
    (offset, previous) => {
      if (previous !== null && offset !== previous) {
        scrollTo(barRef, offset, 0, false);
      }
    },
  );

  const handleTabLayout = (index: number, event: LayoutChangeEvent) => {
    const {
      width: tabWidth,
      height: tabHeight,
      x: tabX,
    } = event.nativeEvent.layout;

    tabWidths.modify((value) => {
      "worklet";
      value[index] = tabWidth;
      return value;
    });
    tabHeights.modify((value) => {
      "worklet";
      value[index] = tabHeight;
      return value;
    });
    tabOffsets.modify((value) => {
      "worklet";
      value[index] = tabX;
      return value;
    });

    measuredTabs.current.add(index);
    if (measuredTabs.current.size === tabs.length) {
      measurementsReady.value = true;
    }
  };

  return (
    <Animated.ScrollView
      ref={barRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      onLayout={(event) => {
        barWidth.value = event.nativeEvent.layout.width;
      }}
      onContentSizeChange={(width) => {
        contentWidth.value = width;
      }}
      style={styles.bar}
      contentContainerStyle={styles.outerContainer}
    >
      <View
        style={[
          styles.innerContainer,
          {
            backgroundColor: theme.catalogPanel,
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[
            styles.listBackground,
            { backgroundColor: theme.catalogPanel },
          ]}
        />
        <TabIndicator
          indexDecimal={indexDecimal}
          tabWidths={tabWidths}
          tabHeights={tabHeights}
          tabOffsets={tabOffsets}
          inputRange={indexes}
          measurementsReady={measurementsReady}
          isPagerScrolling={isPagerScrolling}
          hasPagerInteraction={hasPagerInteraction}
          backgroundColor={theme.tabPillSurface}
          shadowColor={theme.shadow}
        />
        {tabs.map((tab, index) => (
          <TabItem
            key={tab.value}
            index={index}
            tabName={tab.label}
            indexDecimal={indexDecimal}
            activeColor={theme.primary}
            inactiveColor={theme.secondary}
            onPress={() => onTabPress(tab.value)}
            onLayout={(event) => handleTabLayout(index, event)}
          />
        ))}
      </View>
    </Animated.ScrollView>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexGrow: 0,
  },
  outerContainer: {
    paddingHorizontal: TAB_BAR_OUTER_PADDING,
  },
  innerContainer: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    padding: 3,
    borderRadius: 24,
    borderCurve: "continuous",
  },
  listBackground: {
    position: "absolute" as const,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 24,
    overflow: "hidden" as const,
  },
});
