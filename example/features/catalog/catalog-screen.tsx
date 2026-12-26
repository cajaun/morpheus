import { useCallback, useRef } from "react";
import { type FlatList, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { DemoGroup } from "@/shared/demo/types";
import { useDemoTheme } from "@/shared/theme/demo-theme";
import { demoGroups } from "./demos";
import { FormLink, FormSection } from "./form";
import { TopTabs } from "./tabs/top-tabs";
import { useHeaderHeight } from "./use-header-height";

const TABS = demoGroups.map((group, index) => ({
  label: group.label,
  value: index,
}));

// pill tabs over a pager with one list of demos per group
export const CatalogScreen = () => {
  const theme = useDemoTheme();
  const { bottom } = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { width } = useWindowDimensions();
  const pagerRef = useRef<FlatList<DemoGroup>>(null);
  const indexDecimal = useSharedValue(0);
  const isPagerScrolling = useSharedValue(false);
  const hasPagerInteraction = useSharedValue(false);

  const scrollHandler = useAnimatedScrollHandler({
    onBeginDrag: () => {
      hasPagerInteraction.value = true;
      isPagerScrolling.value = true;
    },
    onMomentumBegin: () => {
      isPagerScrolling.value = true;
    },
    onScroll: (event) => {
      indexDecimal.value = width === 0 ? 0 : event.contentOffset.x / width;
    },
    onMomentumEnd: () => {
      isPagerScrolling.value = false;
    },
  });

  const handleTabPress = useCallback(
    (index: number) => {
      hasPagerInteraction.value = true;

      if (Math.round(indexDecimal.value) === index) {
        isPagerScrolling.value = false;
        return;
      }

      isPagerScrolling.value = true;
      pagerRef.current?.scrollToOffset({
        offset: index * width,
        animated: true,
      });
    },
    [hasPagerInteraction, indexDecimal, isPagerScrolling, width],
  );

  return (
    <Animated.ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        paddingTop: headerHeight + 16,
        paddingBottom: bottom + 28,
      }}
      showsVerticalScrollIndicator={false}
    >
      <TopTabs
        tabs={TABS}
        indexDecimal={indexDecimal}
        isPagerScrolling={isPagerScrolling}
        hasPagerInteraction={hasPagerInteraction}
        onTabPress={handleTabPress}
      />
      <Animated.FlatList
        ref={pagerRef}
        data={demoGroups}
        horizontal
        pagingEnabled
        bounces={false}
        // the lists differ in length, all of them together keep the page from changing height on a swipe
        initialNumToRender={demoGroups.length}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={scrollHandler}
        keyExtractor={(group) => group.id}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        style={{ width, flexGrow: 0, marginTop: 8 }}
        renderItem={({ item }) => (
          <View style={{ width, paddingHorizontal: 20 }}>
            <FormSection style={{ backgroundColor: theme.catalogPanel }}>
              {item.demos.map((demo) => (
                <FormLink
                  key={demo.id}
                  label={demo.label}
                  href={{ pathname: "/demo/[demo]", params: { demo: demo.id } }}
                />
              ))}
            </FormSection>
          </View>
        )}
      />
    </Animated.ScrollView>
  );
};
