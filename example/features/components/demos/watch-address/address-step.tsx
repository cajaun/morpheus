import { useState } from "react";
import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { FieldShell } from "@/features/components/kit/field-shell";
import { trayTextInputStyle } from "@/features/components/kit/input-styles";
import { PrimaryButton } from "@/features/components/kit/primary-button";
import { trayDemoColors } from "@/shared/theme/tokens";

export const WatchAddressInputStep = () => {
  const { close } = useTrayNavigation();
  const [address, setAddress] = useState("");

  return (
    <Tray.Body>
      <Tray.Section style={{ gap: 20 }}>
        <FieldShell>
          <Tray.TextInput
            value={address}
            onChangeText={setAddress}
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus={true}
            autoComplete="off"
            clearButtonMode="while-editing"
            keyboardType="ascii-capable"
            placeholder="ENS or Address"
            placeholderTextColor={trayDemoColors.secondaryText}
            returnKeyType="done"
            smartInsertDelete={false}
            spellCheck={false}
            textContentType="none"
            style={{ ...trayTextInputStyle, height: 28 }}
          />
        </FieldShell>

        <View
          style={{
            minHeight: 90,
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            paddingHorizontal: 16,
          }}
        >
          <SymbolView
            name="binoculars.fill"
            tintColor="#D6DAE0"
            size={65}
            weight="regular"
          />

          <Text
            className="font-medium text-center text-[#B6BAC2]"
            style={{
              fontSize: 20,
              lineHeight: 28,
              letterSpacing: 0.2,
            }}
          >
            Search or paste an address{"\n"}to start watching a wallet
          </Text>
        </View>
      </Tray.Section>

      <View style={{ paddingTop: 4, paddingBottom: 28, width: "100%" }}>
        <PrimaryButton label="Continue" onPress={close} />
      </View>
    </Tray.Body>
  );
};
