import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { StablecoinIcon } from "@/features/components/kit/stablecoin-icons";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { MUTED } from "./colors";

const CurrencyOption = ({
  icon,
  name,
  ticker,
  onPress,
}: {
  icon: ReactNode;
  name: string;
  ticker: string;
  onPress: () => void;
}) => (
  <PressableScale onPress={onPress} className="w-full">
    <View className="h-24 w-full flex-row items-center gap-4 rounded-3xl border border-[#EAEAEA] bg-white px-5">
      <View className="h-12 w-12 items-center justify-center">
        <View style={{ transform: [{ scale: 1.55 }] }}>{icon}</View>
      </View>
      <View className="gap-1">
        <Text className="font-semibold text-black" style={trayDemoText.Title2}>
          {name}
        </Text>
        <Text
          className="font-medium"
          style={[trayDemoText.Title3, { color: MUTED }]}
        >
          {ticker}
        </Text>
      </View>
    </View>
  </PressableScale>
);

export const AddPaymentCurrencyStep = () => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section className="gap-4 pt-6 pb-7">
        <CurrencyOption
          icon={<StablecoinIcon kind="gho" />}
          name="GHO"
          ticker="GHO"
          onPress={next}
        />
        <CurrencyOption
          icon={<StablecoinIcon kind="usdc" />}
          name="USD Coin"
          ticker="USDC"
          onPress={next}
        />
        <CurrencyOption
          icon={<StablecoinIcon kind="usdt" />}
          name="Tether"
          ticker="USDT"
          onPress={next}
        />
      </Tray.Section>
    </Tray.Body>
  );
};
