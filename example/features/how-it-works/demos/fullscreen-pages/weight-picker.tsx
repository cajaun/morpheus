import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Slider } from "@/shared/tray/slider";
import { Note } from "@/shared/tray/text";
import { useTrayTheme } from "@/shared/tray/theme";

const LIGHTEST = 1;

const HEAVIEST = 20;

const COMPARISONS = [
  [2, "About as heavy as a laptop"],
  [5, "About as heavy as a cat"],
  [9, "About as heavy as a car tyre"],
  [14, "About as heavy as a bicycle"],
  [HEAVIEST, "About as heavy as a packed suitcase"],
] as const;

export const WeightPicker = ({
  weight,
  onChange,
}: {
  weight: number;
  onChange: (weight: number) => void;
}) => {
  const theme = useTrayTheme();
  const comparison = COMPARISONS.find(([limit]) => weight <= limit)?.[1];

  return (
    <>
      <View
        style={{
          alignItems: "center",
          backgroundColor: theme.surface,
          borderRadius: 22,
          gap: 4,
          height: 190,
          justifyContent: "center",
          padding: 22,
        }}
      >
        <Text
          className="font-bold"
          style={{
            color: theme.text,
            fontSize: 64,
            fontVariant: ["tabular-nums"],
            lineHeight: 74,
          }}
        >
          {weight} kg
        </Text>
        <Note>{comparison}</Note>
      </View>
      <View style={{ alignItems: "center", flexDirection: "row", gap: 16 }}>
        <SymbolView name="shippingbox" tintColor={theme.muted} size={20} />
        <Slider
          label="Weight in kilograms"
          minimum={LIGHTEST}
          maximum={HEAVIEST}
          value={weight}
          onChange={onChange}
        />
        <SymbolView name="shippingbox.fill" tintColor={theme.text} size={30} />
      </View>
    </>
  );
};
