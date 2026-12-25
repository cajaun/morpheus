import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { trayDemoText } from "@/shared/theme/tokens";

export const StablecoinRow = ({
  name,
  ticker,
  icon,
  backgroundColor = "#FCFBFB",
}: {
  name: string;
  ticker: string;
  icon: ReactNode;
  backgroundColor?: string;
}) => (
  <View
    className="h-12 w-full flex-row items-center justify-between rounded-2xl px-4"
    style={{ backgroundColor }}
  >
    <View className="flex-row items-center gap-3">
      {icon}
      <Text className="font-medium text-black" style={trayDemoText.Title3}>
        {name}
      </Text>
    </View>
    <Text
      className="font-medium"
      style={[trayDemoText.Title3, { color: "#858585" }]}
    >
      {ticker}
    </Text>
  </View>
);
