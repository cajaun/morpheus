import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { tick } from "./haptics";

export const Pills = ({ children }: { children: ReactNode }) => (
  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
    {children}
  </View>
);

export const Pill = ({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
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
        backgroundColor: selected ? theme.action : theme.surface,
        borderRadius: 23,
        height: 46,
        justifyContent: "center",
        paddingHorizontal: 18,
      }}
    >
      <Text
        className="font-semibold"
        style={[
          trayDemoText.Headline,
          { color: selected ? theme.onAction : theme.text },
        ]}
      >
        {label}
      </Text>
    </PressableScale>
  );
};
