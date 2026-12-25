import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import { trayDemoText } from "@/shared/theme/tokens";

export const DemoCard = ({
  height,
  color,
  tint,
  icon,
}: {
  height: number;
  color: string;
  tint: string;
  icon: SFSymbol;
}) => (
  <View
    style={{
      height,
      borderRadius: 24,
      backgroundColor: color,
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <SymbolView name={icon} tintColor={tint} size={64} weight="bold" />
  </View>
);

export const DemoCopy = ({ children }: { children: ReactNode }) => (
  <Text
    className="font-medium"
    style={[trayDemoText.Body, { color: "#6B6D73" }]}
  >
    {children}
  </Text>
);
