import { View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { PrimaryButton } from "@/features/components/kit/primary-button";
import { PURPLE } from "./colors";

export const AddressDetailsStep = ({
  address,
  onChangeAddress,
  showAction = true,
}: {
  address: string;
  onChangeAddress: (value: string) => void;
  showAction?: boolean;
}) => {
  const { close } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section
        className={showAction ? "gap-4 pt-6 pb-7" : "gap-4 pt-6"}
        withAction={showAction}
      >
        <View className="relative h-27 w-27 self-center items-center justify-center mb-4 rounded-full bg-[#EBEAEA]">
          <SymbolView
            name="rectangle.on.rectangle.angled"
            type="palette"
            tintColor="#B8B9BC"
            size={64}
            weight="medium"
          />
          <View
            className="absolute right-0 bottom-0 h-10 w-10 items-center justify-center rounded-full bg-white"
            style={{
              shadowColor: "#000000",
              shadowOpacity: 0.08,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 4 },
              elevation: 3,
            }}
          >
            <SymbolView
              name="pencil"
              type="palette"
              tintColor="#000000"
              size={24}
              weight="bold"
            />
          </View>
        </View>

        <View className="h-12 w-full items-center justify-center rounded-3xl bg-[#F5F5F5] px-5">
          <Tray.TextInput
            value={address}
            onChangeText={onChangeAddress}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect={false}
            autoFocus
            keyboardType="ascii-capable"
            returnKeyType="done"
            selectionColor={PURPLE}
            spellCheck={false}
            className="h-8 w-full p-0 text-center text-[20px] leading-6 font-semibold text-[#101318]"
            textAlign="center"
            textContentType="none"
          />
        </View>

        {showAction ? (
          <PrimaryButton
            backgroundColor={PURPLE}
            label="Add Wallet"
            onPress={close}
          />
        ) : null}
      </Tray.Section>
    </Tray.Body>
  );
};
