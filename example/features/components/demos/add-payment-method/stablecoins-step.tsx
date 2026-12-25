import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import {
  AaveBorrowIcon,
  StablecoinIcon,
} from "@/features/components/kit/stablecoin-icons";
import { StablecoinRow } from "@/features/components/kit/stablecoin-row";
import { HeaderIconButton } from "@/features/components/kit/step-header";
import { trayDemoText } from "@/shared/theme/tokens";
import { MUTED, STABLECOINS_BACKGROUND, STABLECOINS_PURPLE } from "./colors";

// over the page's own title, its close button goes back a step
export const StablecoinsHeader = () => {
  const { back } = useTrayNavigation();

  return (
    <Tray.Header>
      <Tray.HeaderRow
        right={<HeaderIconButton icon="xmark" color={MUTED} onPress={back} />}
      >
        <View />
      </Tray.HeaderRow>
    </Tray.Header>
  );
};

export const AddPaymentStablecoinsStep = () => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body style={{ paddingHorizontal: 0 }}>
      <View
        className="w-full"
        style={{ backgroundColor: STABLECOINS_BACKGROUND }}
      >
        <View className="-mt-4 px-9 pb-8 pt-0">
          <View className="h-16 w-14 items-start justify-start">
            <AaveBorrowIcon />
          </View>

          <Text
            className="mt-6 font-semibold text-black"
            style={trayDemoText.LargeTitle}
          >
            Add Stablecoins
          </Text>

          <View className="mt-6 flex-row items-center gap-2">
            <SymbolView name="clock" tintColor={STABLECOINS_PURPLE} size={22} />
            <Text
              className="font-semibold"
              style={[trayDemoText.Body, { color: STABLECOINS_PURPLE }]}
            >
              Less than 30s to receive
            </Text>
          </View>
        </View>
      </View>

      <Tray.Section className="bg-white px-9 pt-8 pb-7" withAction>
        <Text
          className="font-medium"
          style={[trayDemoText.Title3, { color: MUTED }]}
        >
          To start earning interest, send any of{"\n"}the following stablecoins
          to your{"\n"}Aave wallet address.
        </Text>

        <View className="mt-2 gap-2">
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
          className="mt-2 font-medium"
          style={[trayDemoText.Subheadline, { color: MUTED }]}
        >
          Please note Aave accepts stablecoin on major EVM networks.
        </Text>

        <Tray.PrimaryButton
          onPress={next}
          style={{ backgroundColor: STABLECOINS_PURPLE }}
        >
          <Text
            className="font-semibold text-white"
            style={trayDemoText.Button}
          >
            I Understand, Continue
          </Text>
        </Tray.PrimaryButton>
      </Tray.Section>
    </Tray.Body>
  );
};
