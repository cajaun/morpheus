import type { ReactNode } from "react";
import { View } from "react-native";
import { Tray, useTrayNavigation, useTrayPages } from "react-native-morpheus";
import { TRAY_HEADER_CLOSE_BUTTON_SIZE } from "react-native-morpheus/constants";
import Animated, {
  interpolate,
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { HeaderAction } from "./step-header";

const PageMark = ({
  index,
  progress,
}: {
  index: number;
  progress: SharedValue<number>;
}) => {
  const theme = useTrayTheme();
  const style = useAnimatedStyle(() => {
    const distance = Math.min(Math.abs(progress.value - index), 1);

    return {
      backgroundColor: interpolateColor(
        distance,
        [0, 1],
        [theme.text, theme.control],
      ),
      width: interpolate(distance, [0, 1], [28, 12]),
    };
  });

  return <Animated.View style={[{ borderRadius: 2, height: 4 }, style]} />;
};

// a fullscreen step's header, its button leaves the page or goes back one
export const ScreenHeader = ({
  progress = false,
  closesFromAnyPage = false,
  right,
}: {
  progress?: boolean;
  // for pages that can't be undone
  closesFromAnyPage?: boolean;
  right?: ReactNode;
}) => {
  const { close, requestClose } = useTrayNavigation();
  const pages = useTrayPages();
  const isLaterPage = pages.pageIndex > 0;
  const canGoBack = isLaterPage && !closesFromAnyPage;

  return (
    <Tray.Header style={{ alignItems: "center", flexDirection: "row" }}>
      <HeaderAction
        icon={canGoBack ? "chevron.left" : "xmark"}
        label={canGoBack ? "Back" : "Close"}
        onPress={
          canGoBack ? pages.backPage : isLaterPage ? close : requestClose
        }
      />
      <View
        style={{
          flex: 1,
          flexDirection: "row",
          gap: 5,
          justifyContent: "center",
        }}
      >
        {progress
          ? Array.from({ length: pages.totalPages }, (_, index) => (
              <PageMark key={index} index={index} progress={pages.progress} />
            ))
          : null}
      </View>
      {/* balances the button so the progress sits in the center */}
      {right ?? <View style={{ width: TRAY_HEADER_CLOSE_BUTTON_SIZE }} />}
    </Tray.Header>
  );
};
