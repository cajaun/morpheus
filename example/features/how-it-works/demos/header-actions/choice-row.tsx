import { Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { useTrayTheme } from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

export const ChoiceRow = ({
  labels,
  selected,
  onSelect,
}: {
  labels: readonly string[];
  selected: number;
  onSelect: (index: number) => void;
}) => {
  const theme = useTrayTheme();

  return (
    <View style={{ flexDirection: "row", gap: 10 }}>
      {labels.map((label, index) => (
        <PressableScale
          key={label}
          onPress={() => {
            void Haptics.selectionAsync();
            onSelect(index);
          }}
          style={{
            alignItems: "center",
            backgroundColor: index === selected ? theme.action : theme.surface,
            borderRadius: 18,
            flex: 1,
            height: 56,
            justifyContent: "center",
          }}
        >
          <Text
            className="font-semibold"
            style={[
              trayDemoText.Title3,
              { color: index === selected ? theme.onAction : theme.text },
            ]}
          >
            {label}
          </Text>
        </PressableScale>
      ))}
    </View>
  );
};
