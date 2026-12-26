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
import { useTrayTheme } from "@/shared/tray/theme";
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

export const ScreenHeader = ({
  progress = false,
  closesFromAnyPage = false,
  right,
}: {
  progress?: boolean;
  closesFromAnyPage?: boolean;
  right?: ReactNode;
}) => {
  const { close, requestClose } = useTrayNavigation();
  const pages = useTrayPages();
  const leave = closesFromAnyPage && pages.pageIndex > 0 ? close : requestClose;

  return (
    <Tray.Header style={{ alignItems: "center", flexDirection: "row" }}>
      <HeaderAction icon="xmark" label="Close" onPress={leave} />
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
      {right ?? <View style={{ width: TRAY_HEADER_CLOSE_BUTTON_SIZE }} />}
    </Tray.Header>
  );
};
