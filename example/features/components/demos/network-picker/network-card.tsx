import { Text, View } from "react-native";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import type { Network } from "./networks";

const CARD_BORDER = "#EFEFF1";

export const NetworkBadge = ({ network }: { network: Network }) => (
  <View
    style={{
      alignItems: "center",
      backgroundColor: network.badgeColor,
      borderRadius: 20,
      height: 40,
      justifyContent: "center",
      width: 40,
    }}
  >
    <Text className="font-bold text-white" style={trayDemoText.Headline}>
      {network.badge}
    </Text>
  </View>
);

export const NetworkLabel = ({ network }: { network: Network }) => (
  <View style={{ alignItems: "baseline", flexDirection: "row", gap: 10 }}>
    <Text className="font-bold" style={trayDemoText.Title3}>
      {network.name}
    </Text>
    <Text
      className="font-semibold"
      style={[trayDemoText.Body, { color: trayDemoColors.mutedText }]}
    >
      Min. ${network.minimum}
    </Text>
  </View>
);

// a bordered card row, the first step's list
export const NetworkCard = ({
  children,
  onPress,
}: {
  children: React.ReactNode;
  onPress: () => void;
}) => (
  <PressableScale
    onPress={onPress}
    style={{
      alignItems: "center",
      borderColor: CARD_BORDER,
      borderRadius: 24,
      borderWidth: 1.5,
      flexDirection: "row",
      gap: 16,
      height: 76,
      paddingHorizontal: 20,
    }}
  >
    {children}
  </PressableScale>
);
