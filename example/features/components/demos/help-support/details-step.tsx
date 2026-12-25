import { useState } from "react";
import { Image, Text, View } from "react-native";
import { Tray } from "react-native-morpheus";
import { FieldShell } from "@/features/components/kit/field-shell";
import { trayTextInputStyle } from "@/features/components/kit/input-styles";
import { trayDemoText } from "@/shared/theme/tokens";

export const YourDetailsStep = () => {
  const [name, setName] = useState("Test");
  const [email, setEmail] = useState("valmiera.com");

  return (
    <Tray.Body>
      <Tray.Section style={{ gap: 16 }}>
        <Text
          className="font-medium text-[#B9BDC2]"
          style={trayDemoText.Title2}
        >
          Please let us know your email so we can follow up if we need to.
        </Text>

        <FieldShell>
          <Tray.TextInput
            value={name}
            autoFocus
            onChangeText={setName}
            autoCapitalize="words"
            autoCorrect={false}
            autoComplete="off"
            clearButtonMode="while-editing"
            smartInsertDelete={false}
            spellCheck={false}
            textContentType="name"
            style={{ ...trayTextInputStyle, height: 28 }}
          />
        </FieldShell>

        <FieldShell>
          <Tray.TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            keyboardType="email-address"
            smartInsertDelete={false}
            spellCheck={false}
            textContentType="emailAddress"
            style={{ ...trayTextInputStyle, height: 28 }}
          />
        </FieldShell>

        <FieldShell
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            className="font-medium text-[#101318]"
            style={trayDemoText.Title2}
          >
            Wallet
          </Text>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
            }}
          >
            <Image
              source={{ uri: "https://i.pravatar.cc/80?img=12" }}
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
              }}
            />

            <Text
              className="font-medium text-[#101318]"
              style={trayDemoText.Title2}
            >
              valmiera
            </Text>
          </View>
        </FieldShell>
      </Tray.Section>
    </Tray.Body>
  );
};
