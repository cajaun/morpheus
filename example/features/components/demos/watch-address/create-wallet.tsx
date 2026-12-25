import { useMemo } from "react";
import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { useTrayNavigation, useTrayPages } from "react-native-morpheus";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

const CREATE_WALLET_COLORS = [
  "#F24160",
  "#E63E9D",
  "#C63AE7",
  "#8B4BE8",
  "#574AE5",
  "#3E7BEF",
  "#459CE6",
  "#49A3F0",
  "#53B4CC",
  "#54BC86",
  "#56C752",
  "#7CCC35",
  "#F2BA2F",
  "#FAA332",
  "#F5772A",
  "#F24343",
  "#D2B24B",
  "#CC8F49",
  "#1E437F",
  "#1E1E1E",
] as const;

export const CreateWalletColorGrid = ({
  selectedColor,
  onSelect,
}: {
  selectedColor: string;
  onSelect: (color: string) => void;
}) => {
  const rows = useMemo(() => {
    const size = 5;
    return Array.from({ length: 4 }, (_, rowIndex) =>
      CREATE_WALLET_COLORS.slice(rowIndex * size, rowIndex * size + size),
    );
  }, []);

  return (
    <View style={{ gap: 16 }}>
      {rows.map((row, rowIndex) => (
        <View
          key={rowIndex}
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          {row.map((color) => {
            const isSelected = color === selectedColor;

            return (
              <PressableScale
                key={color}
                onPress={() => onSelect(color)}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 21,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: color,
                  borderWidth: isSelected ? 2 : 0,
                  borderColor: "#101318",
                }}
              >
                {isSelected ? (
                  <View
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: "#FFFFFF",
                    }}
                  />
                ) : null}
              </PressableScale>
            );
          })}
        </View>
      ))}
    </View>
  );
};

export const CreateWalletAvatarPicker = ({
  selectedColor,
  selected,
  onPress,
}: {
  selectedColor: string;
  selected: boolean;
  onPress: () => void;
}) => {
  return (
    <PressableScale
      onPress={onPress}
      style={{
        width: 200,
        height: 200,
        borderRadius: 100,
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "center",
        borderWidth: 6,
        borderStyle: "dashed",
        borderColor: selected ? selectedColor : "#EFF0F2",
        backgroundColor: selected ? `${selectedColor}1A` : "transparent",
      }}
    >
      {selected ? (
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: selectedColor,
          }}
        />
      ) : (
        <SymbolView
          name="plus"
          tintColor="#E6E7E9"
          size={72}
          weight="semibold"
        />
      )}
    </PressableScale>
  );
};

export const CreateWalletFlowFooter = () => {
  const { pageIndex, totalPages, nextPage } = useTrayPages();
  const { close } = useTrayNavigation();
  const { bottom } = useSafeAreaInsets();
  const isLastPage = pageIndex === totalPages - 1;

  return (
    <View
      style={{
        paddingTop: 12,
        paddingHorizontal: 40,
        paddingBottom: bottom,
        gap: 18,
      }}
    >
      <PressableScale
        onPress={isLastPage ? close : nextPage}
        style={{
          height: 50,
          borderRadius: 25,
          width: "100%",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: trayDemoColors.primaryAction,
        }}
      >
        <Text className="font-semibold text-white" style={trayDemoText.Button}>
          Continue
        </Text>
      </PressableScale>
    </View>
  );
};
