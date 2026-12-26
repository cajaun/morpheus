import { type ReactNode, useLayoutEffect, useRef } from "react";
import { Pressable, type ScrollView, Text, View } from "react-native";
import { useTrayTheme } from "@/shared/tray/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import { tick } from "./haptics";
import { SelectBackground, SelectTick } from "./selection";
import { Note } from "./text";

export const LIST_BLEED = 14;

export const LIST_STYLE = { marginHorizontal: -LIST_BLEED };

export const LIST_CONTENT_STYLE = {
  gap: 0,
  paddingHorizontal: LIST_BLEED,
  paddingTop: 10,
};

export const useTopOnSearch = (query: string) => {
  const scrollRef = useRef<ScrollView>(null);

  useLayoutEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [query]);

  return scrollRef;
};

export const ListRow = ({
  title,
  detail,
  lead,
  selected = false,
  onPress,
}: {
  title: string;
  detail?: string;
  lead?: ReactNode;
  selected?: boolean;
  onPress: () => void;
}) => {
  const theme = useTrayTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        tick();
        onPress();
      }}
      style={{
        alignItems: "center",
        flexDirection: "row",
        gap: 14,
        minHeight: 64,
      }}
    >
      <SelectBackground
        selected={selected}
        style={{ bottom: 2, left: -LIST_BLEED, right: -LIST_BLEED, top: 2 }}
      />
      {lead}
      <View style={{ flex: 1 }}>
        <Text
          className="font-semibold"
          numberOfLines={1}
          style={[
            trayDemoText.Title3,
            { color: theme.text, textAlign: "left" },
          ]}
        >
          {title}
        </Text>
        {detail ? <Note lines={1}>{detail}</Note> : null}
      </View>
      <SelectTick selected={selected} />
    </Pressable>
  );
};
