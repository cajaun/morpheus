import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { PrimaryButton } from "@/features/components/kit/primary-button";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { MUTED, PURPLE } from "./colors";

const AddressField = ({
  value,
  onChangeText,
  autoFocus = false,
}: {
  value: string;
  onChangeText: (value: string) => void;
  autoFocus?: boolean;
}) => (
  <View className="flex-row items-center h-12.5 gap-0 rounded-2xl bg-[#F5F5F5] pl-4 pr-2.5">
    <SymbolView
      name="magnifyingglass"
      type="palette"
      tintColor={MUTED}
      size={22}
    />
    <Tray.TextInput
      value={value}
      onChangeText={onChangeText}
      autoCapitalize="none"
      autoComplete="off"
      autoCorrect={false}
      autoFocus={autoFocus}
      keyboardType="ascii-capable"
      placeholder="ENS or Address"
      placeholderTextColor="#A9A9A9"
      returnKeyType="done"
      selectionColor={PURPLE}
      spellCheck={false}
      className="min-w-0 flex-1 ml-2 h-8 p-0 text-[20px] leading-6 font-medium text-[#101318]"
      textContentType="none"
    />
    <PressableScale
      className="w-16.5 h-8 items-center justify-center rounded-full bg-[#8E8BFF]"
      onPress={() => onChangeText("benji.eth")}
    >
      <Text className="text-[18px] leading-7 tracking-[0.2px] font-semibold text-white">
        Paste
      </Text>
    </PressableScale>
  </View>
);

export const AddWalletAddressStep = ({
  address,
  onChangeAddress,
  showAction = true,
}: {
  address: string;
  onChangeAddress: (value: string) => void;
  showAction?: boolean;
}) => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section
        className={showAction ? "gap-4 pt-6 pb-7" : "gap-4 pt-6"}
        withAction={showAction}
      >
        <AddressField
          value={address}
          onChangeText={onChangeAddress}
          autoFocus
        />

        <View className="h-44 items-center justify-center gap-5 px-4">
          <SymbolView
            name="binoculars.fill"
            type="palette"
            tintColor="#D0D1D4"
            size={70}
            weight="medium"
          />
          <Text className="text-center text-[20px] leading-7 tracking-[0.2px] font-medium text-[#A9A9A9]">
            Search or paste an address to{"\n"}add a stablecoin wallet
          </Text>
        </View>

        {showAction ? (
          <PrimaryButton backgroundColor={PURPLE} label="Next" onPress={next} />
        ) : null}
      </Tray.Section>
    </Tray.Body>
  );
};
