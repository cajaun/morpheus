import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { MUTED } from "./colors";

const NetworkLogo = ({ label, color }: { label: string; color: string }) => (
  <View
    className="h-10 w-10 items-center justify-center rounded-full"
    style={{ backgroundColor: color }}
  >
    <Text className="text-[18px] font-bold text-white">{label}</Text>
  </View>
);

const NetworkOption = ({
  label,
  logo,
  comingSoon = false,
  onPress,
}: {
  label: string;
  logo: ReactNode;
  comingSoon?: boolean;
  onPress?: () => void;
}) => (
  <PressableScale onPress={onPress} className="w-full">
    <View className="h-18 w-full flex-row items-center justify-between rounded-3xl border border-[#EAEAEA] bg-white px-5">
      <View className="flex-row items-center gap-4">
        {logo}
        <Text
          className="font-semibold"
          style={[
            trayDemoText.Title2,
            { color: comingSoon ? MUTED : "#111111" },
          ]}
        >
          {label}
        </Text>
      </View>
      {comingSoon ? (
        <Text
          className="font-semibold text-[#D0D0D0]"
          style={trayDemoText.Title3}
        >
          Coming Soon
        </Text>
      ) : null}
    </View>
  </PressableScale>
);

export const AddPaymentNetworkStep = () => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section className="gap-4 pt-6 pb-7">
        <NetworkOption
          label="Arbitrum"
          logo={<NetworkLogo label="A" color="#2D3E58" />}
          onPress={next}
        />
        <NetworkOption
          label="Base"
          comingSoon
          logo={<NetworkLogo label="—" color="#8BAEFF" />}
        />
        <NetworkOption
          label="Ethereum"
          comingSoon
          logo={<NetworkLogo label="♦" color="#A9AAAF" />}
        />
        <NetworkOption
          label="Polygon"
          comingSoon
          logo={<NetworkLogo label="⬡" color="#B79AEF" />}
        />
        <NetworkOption
          label="Avalanche"
          comingSoon
          logo={<NetworkLogo label="▲" color="#F39AA8" />}
        />
      </Tray.Section>
    </Tray.Body>
  );
};
