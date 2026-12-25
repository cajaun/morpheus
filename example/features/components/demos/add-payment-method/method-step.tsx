import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { PressableScale } from "@/shared/ui/pressable-scale";

const BankLogoCluster = () => (
  <View className="flex-row items-center w-18 shrink-0">
    <View
      className="w-7.5 h-7.5 items-center justify-center rounded-full border-2 border-white"
      style={{ backgroundColor: "#004BFF" }}
    >
      <Text className="text-[16px] font-bold text-white">▣</Text>
    </View>
    <View
      className="-ml-2.25 w-7.5 h-7.5 items-center justify-center rounded-full border-2 border-white"
      style={{ backgroundColor: "#BB0125" }}
    >
      <Text className="text-[9px] font-bold text-white">WF</Text>
    </View>
    <View
      className="-ml-2.25 w-7.5 h-7.5 items-center justify-center rounded-full border-2 border-white"
      style={{ backgroundColor: "#003754" }}
    >
      <Text className="text-[9px] font-bold text-white">C1</Text>
    </View>
  </View>
);

const StablecoinLogoCluster = () => (
  <View className="flex-row items-center w-18 shrink-0">
    <View
      className="w-7.5 h-7.5 items-center justify-center rounded-full border-2 border-white"
      style={{ backgroundColor: "#009A6D" }}
    >
      <Text className="text-[16px] font-bold text-white">₮</Text>
    </View>
    <View
      className="-ml-2.25 w-7.5 h-7.5 items-center justify-center rounded-full border-2 border-white"
      style={{ backgroundColor: "#006BCA" }}
    >
      <Text className="text-[16px] font-bold text-white">¢</Text>
    </View>
    <View
      className="-ml-2.25 w-7.5 h-7.5 items-center justify-center rounded-full border-2 border-white"
      style={{ backgroundColor: "#00D13A" }}
    >
      <Text className="text-[16px] font-bold text-white">●</Text>
    </View>
  </View>
);

const PaymentMethodCard = ({
  children,
  onPress,
  className,
}: {
  children: ReactNode;
  onPress: () => void;
  className: string;
}) => (
  <PressableScale onPress={onPress} className={className}>
    {children}
  </PressableScale>
);

export const AddPaymentMethodStep = ({
  bankAccountEnabled = true,
}: {
  bankAccountEnabled?: boolean;
}) => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section className="gap-4 pt-7 pb-7">
        <PaymentMethodCard
          className="w-full h-34 gap-4 rounded-3xl border border-[#EAEAEA] bg-white px-5 py-4"
          onPress={bankAccountEnabled ? next : () => {}}
        >
          <View className="flex-row items-start justify-between gap-3">
            <View className="min-w-0 shrink">
              <Text
                className="text-[23px] leading-7 font-semibold text-black"
                numberOfLines={1}
              >
                Bank Account
              </Text>
              <Text
                className="text-[17px] leading-5.5 font-medium text-[#858585]"
                numberOfLines={1}
              >
                Up to $15,000
              </Text>
            </View>

            <View className="w-23.25 h-6 items-center justify-center rounded-lg bg-[#01CF47]">
              <Text className="text-[17px] leading-5.5 font-semibold text-white">
                Suggested
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-3">
            <BankLogoCluster />
            <View className="min-w-0 flex-1">
              <Text
                className="text-[17px] leading-5.5 font-medium text-[#858585]"
                numberOfLines={1}
              >
                Instant bank connection
              </Text>
              <Text
                className="text-[17px] leading-5.5 font-medium text-[#858585]"
                numberOfLines={1}
              >
                Powered by Plaid
              </Text>
            </View>
          </View>
        </PaymentMethodCard>

        <PaymentMethodCard
          className="w-full h-20 justify-center gap-4 rounded-3xl border border-[#EAEAEA] bg-white px-5 py-3.5"
          onPress={next}
        >
          <View className="flex-row items-start justify-between gap-3">
            <View className="min-w-0 shrink">
              <Text
                className="text-[23px] leading-7 font-semibold text-black"
                numberOfLines={1}
              >
                Stablecoin Wallet
              </Text>
              <Text
                className="text-[17px] leading-5.5 font-medium text-[#858585]"
                numberOfLines={1}
              >
                Unlimited
              </Text>
            </View>

            <StablecoinLogoCluster />
          </View>
        </PaymentMethodCard>
      </Tray.Section>
    </Tray.Body>
  );
};
