import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import {
  AaveBorrowIcon,
  StablecoinIcon,
} from "@/features/components/kit/stablecoin-icons";
import { StablecoinRow } from "@/features/components/kit/stablecoin-row";
import { trayDemoText } from "@/shared/theme/tokens";
import { MUTED_TEXT, PURPLE, TOP_BACKGROUND } from "./colors";

const AaveMark = () => (
  <View className="h-16 w-14 items-start justify-start">
    <AaveBorrowIcon />
  </View>
);

export const AddStablecoinsStep = () => (
  <Tray.Body style={{ paddingHorizontal: 0 }}>
    <View className="w-full" style={{ backgroundColor: TOP_BACKGROUND }}>
      <View className="-mt-4 px-9 pb-9 pt-0">
        <AaveMark />

        <Text
          className="mt-6 font-semibold text-black"
          style={trayDemoText.LargeTitle}
        >
          Add Stablecoins
        </Text>

        <View className="mt-6 flex-row items-center gap-2">
          <SymbolView name="clock" tintColor={PURPLE} size={22} />
          <Text
            className="font-semibold"
            style={[trayDemoText.Body, { color: PURPLE }]}
          >
            Less than 30s to receive
          </Text>
        </View>
      </View>
    </View>

    <View className="w-full bg-white px-9 pb-0 pt-9">
      <Text
        className="font-medium"
        style={[trayDemoText.Title3, { color: MUTED_TEXT }]}
      >
        To start earning interest, send any of{"\n"}the following stablecoins to
        your{"\n"}Aave wallet address.
      </Text>

      <View className="mt-8 gap-2">
        <StablecoinRow
          name="GHO"
          ticker="GHO"
          icon={<StablecoinIcon kind="gho" />}
        />
        <StablecoinRow
          name="USD Coin"
          ticker="USDC"
          icon={<StablecoinIcon kind="usdc" />}
          backgroundColor="#FFFFFF"
        />
        <StablecoinRow
          name="Tether"
          ticker="USDT"
          icon={<StablecoinIcon kind="usdt" />}
        />
      </View>

      <Text
        className="mt-8 font-medium"
        style={[trayDemoText.Subheadline, { color: MUTED_TEXT }]}
      >
        Please note Aave accepts stablecoin on major EVM networks.
      </Text>
    </View>
  </Tray.Body>
);
