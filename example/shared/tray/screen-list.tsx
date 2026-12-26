import type { ReactNode } from "react";
import { useWindowDimensions, View } from "react-native";
import { Tray } from "react-native-morpheus";
import {
  FULL_SCREEN_HEADER_PADDING_TOP,
  TRAY_HEADER_CLOSE_BUTTON_SIZE,
} from "react-native-morpheus/constants";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LIST_BLEED, LIST_STYLE } from "./list";
import { ScreenTitle } from "./text";

const useFullScreenListHeight = () => {
  const { top } = useSafeAreaInsets();
  const { height } = useWindowDimensions();

  return (
    height -
    top -
    FULL_SCREEN_HEADER_PADDING_TOP -
    TRAY_HEADER_CLOSE_BUTTON_SIZE -
    16
  );
};

const PAGE_TITLE_TOP = 24;

export const ScreenList = ({
  title,
  detail,
  gap = 0,
  hasFooter = false,
  children,
}: {
  title: string;
  detail: string;
  gap?: number;
  hasFooter?: boolean;
  children: ReactNode;
}) => {
  const { bottom } = useSafeAreaInsets();

  return (
    <Tray.Body style={{ flex: 1 }}>
      <View style={{ height: useFullScreenListHeight() }}>
        <View style={{ paddingTop: PAGE_TITLE_TOP }}>
          <ScreenTitle title={title}>{detail}</ScreenTitle>
        </View>
        <Tray.Section
          scrollable
          style={[LIST_STYLE, { flex: 1, height: "auto" }]}
          contentContainerStyle={{
            gap,
            paddingBottom: hasFooter ? 140 : bottom + 20,
            paddingHorizontal: LIST_BLEED,
            paddingTop: 4,
          }}
        >
          {children}
        </Tray.Section>
      </View>
    </Tray.Body>
  );
};
