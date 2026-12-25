import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { trayDemoText } from "@/shared/theme/tokens";
import { MUTED } from "./colors";

const AddGhoNetworkLogo = () => (
  <View className="h-5 w-5 items-center justify-center rounded-full bg-[#2D3E58]">
    <Text className="text-[10px] font-bold text-white">A</Text>
  </View>
);

export const AddPaymentGhoStep = () => (
  <Tray.Body>
    <Tray.Section className="items-center gap-4 pt-6 pb-7" withAction>
      <Text
        className="text-center font-semibold text-black"
        style={trayDemoText.Title3}
      >
        0x795084695Fd42835Cc4a{"\n"}5b1036c4F1721ec6BdA4
      </Text>

      <View
        className="mt-3 h-64 w-64 rounded-3xl border border-[#F1F1F1] bg-white"
        style={{
          shadowColor: "#000000",
          shadowOpacity: 0.08,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 8 },
          elevation: 3,
        }}
      />

      <View className="mt-6 w-full items-center gap-3">
        <AddGhoNetworkLogo />
        <View className="flex-row items-center gap-2">
          <Text
            className="font-semibold"
            style={[trayDemoText.Title3, { color: MUTED }]}
          >
            Arbitrum Deposit Address
          </Text>
          <SymbolView
            name="info.circle"
            type="palette"
            tintColor={MUTED}
            size={20}
            weight="regular"
          />
        </View>
        <Text
          className="w-full text-center font-medium"
          style={[trayDemoText.Subheadline, { color: MUTED, fontSize: 15 }]}
        >
          Only send GHO on Arbitrum. Deposit addresses{"\n"}may differ by
          network and can change.
        </Text>
      </View>

      <Tray.PrimaryButton style={{ backgroundColor: "#F5F5F5" }}>
        <Text className="font-bold text-black" style={trayDemoText.Button}>
          Copy Address
        </Text>
      </Tray.PrimaryButton>
    </Tray.Section>
  </Tray.Body>
);
