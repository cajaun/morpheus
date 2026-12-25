import { Text, View } from "react-native";
import { DARK_TEXT, MUTED_TEXT } from "./constants";
import { RemoveWalletControls } from "./controls";
import { WalletCard } from "./wallet-card";

export const RemoveWalletPage = ({ topInset }: { topInset: number }) => {
  return (
    <View style={{ backgroundColor: "#FFFFFF", flex: 1 }}>
      <View style={{ paddingTop: topInset + 13 }}>
        <RemoveWalletControls />
      </View>

      <View
        style={{
          paddingHorizontal: 56,
          paddingTop: 68,
        }}
      >
        <Text
          className="font-semibold"
          style={{
            color: DARK_TEXT,
            fontSize: 32,
            lineHeight: 34,
            letterSpacing: 0.1,
          }}
        >
          Remove Wallet
        </Text>

        <Text
          className="font-medium"
          style={{
            color: MUTED_TEXT,
            fontSize: 21,
            lineHeight: 28,
            marginTop: 8,
          }}
        >
          This wallet will be permanently{"\n"}
          removed from your device.
        </Text>

        <View style={{ marginHorizontal: -30, marginTop: 86 }}>
          <WalletCard />
        </View>
      </View>
    </View>
  );
};
