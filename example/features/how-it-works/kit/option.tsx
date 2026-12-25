import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { tick } from "./haptics";
import { SelectBackground, SelectTick } from "./selection";
import { Note } from "./text";

export const Options = ({ children }: { children: ReactNode }) => (
  <View style={{ gap: 10 }}>{children}</View>
);

// a row to pick, or a card that leads somewhere when it has no selected state
export const Option = ({
  icon,
  lead,
  title,
  detail,
  selected,
  onPress,
}: {
  icon?: SFSymbol;
  // stands in for the icon
  lead?: ReactNode;
  title: string;
  detail?: string;
  selected?: boolean;
  onPress: () => void;
}) => {
  const theme = useTrayTheme();

  return (
    <PressableScale
      onPress={() => {
        tick();
        onPress();
      }}
      style={{
        alignItems: "center",
        backgroundColor: selected === undefined ? theme.surface : "transparent",
        borderRadius: 22,
        flexDirection: "row",
        gap: 14,
        minHeight: 68,
        paddingHorizontal: 18,
        paddingVertical: 14,
      }}
    >
      {selected === undefined ? null : <SelectBackground selected={selected} />}
      {lead}
      {icon ? (
        <SymbolView
          name={icon}
          tintColor={theme.text}
          size={26}
          weight="medium"
          style={{ height: 28, width: 32 }}
        />
      ) : null}
      <View style={{ flex: 1, gap: 1 }}>
        <Text
          className="font-semibold"
          style={[trayDemoText.Title3, { color: theme.text }]}
        >
          {title}
        </Text>
        {detail ? <Note>{detail}</Note> : null}
      </View>
      {selected === undefined ? (
        <SymbolView
          name="chevron.right"
          tintColor={theme.muted}
          size={14}
          weight="bold"
        />
      ) : (
        <SelectTick selected={selected} />
      )}
    </PressableScale>
  );
};
