import { useState } from "react";
import { Text, View } from "react-native";
import { Tray } from "react-native-morpheus";
import { trayTextInputStyle } from "@/features/components/kit/input-styles";
import {
  CreateWalletAvatarPicker,
  CreateWalletColorGrid,
  CreateWalletFlowFooter,
} from "./create-wallet";
import { PageSubtitle, PageTitle } from "./page-text";

export const CreateNewWalletStep = () => {
  const [walletName, setWalletName] = useState("");
  const [selectedColor, setSelectedColor] = useState("#41BBFF");
  const [hasAvatar, setHasAvatar] = useState(false);

  return (
    <Tray.Pages>
      <Tray.Page className="flex-1">
        <Tray.Body style={{ paddingHorizontal: 40, flex: 1 }}>
          <Tray.Section style={{ gap: 0 }}>
            <View style={{ gap: 18 }}>
              <PageTitle>Name Your Wallet</PageTitle>

              <PageSubtitle>Choose a nickname for your wallet.</PageSubtitle>
            </View>

            <View style={{ paddingTop: 28 }}>
              <View
                style={{
                  paddingBottom: 12,
                }}
              >
                <Tray.TextInput
                  value={walletName}
                  onChangeText={setWalletName}
                  autoCapitalize="words"
                  autoFocus={false}
                  autoCorrect={false}
                  autoComplete="off"
                  placeholder="My New Wallet"
                  placeholderTextColor="#D2D5DA"
                  returnKeyType="done"
                  smartInsertDelete={false}
                  spellCheck={false}
                  textContentType="none"
                  style={trayTextInputStyle}
                />
              </View>
            </View>

            <Text
              className="font-medium text-[#B2B6BC]"
              style={{
                fontSize: 16,
                lineHeight: 24,
                letterSpacing: 0.12,
                paddingTop: 22,
              }}
            >
              Your nickname is private and only visible to you
            </Text>
          </Tray.Section>
        </Tray.Body>
      </Tray.Page>

      <Tray.Page className="flex-1">
        <Tray.Body style={{ paddingHorizontal: 40, flex: 1 }}>
          <Tray.Section style={{ gap: 0 }}>
            <View style={{ gap: 12 }}>
              <PageTitle>Choose a Color</PageTitle>

              <PageSubtitle>
                Great. Now choose a color for your{"\n"}wallet, you can always
                edit this later.
              </PageSubtitle>
            </View>

            <View style={{ paddingTop: 58 }}>
              <CreateWalletColorGrid
                selectedColor={selectedColor}
                onSelect={setSelectedColor}
              />
            </View>
          </Tray.Section>
        </Tray.Body>
      </Tray.Page>

      <Tray.Page className="flex-1">
        <Tray.Body style={{ paddingHorizontal: 40, flex: 1 }}>
          <Tray.Section style={{ gap: 0, flex: 1 }}>
            <View style={{ gap: 12 }}>
              <PageTitle>Set a Display Image</PageTitle>

              <PageSubtitle>
                Finally, let's choose an avatar for your{"\n"}wallet. This is
                visible only to you.
              </PageSubtitle>
            </View>

            <View
              style={{ flex: 1, justifyContent: "center", paddingBottom: 60 }}
            >
              <CreateWalletAvatarPicker
                selectedColor={selectedColor}
                selected={hasAvatar}
                onPress={() => setHasAvatar((current) => !current)}
              />
            </View>
          </Tray.Section>
        </Tray.Body>
      </Tray.Page>

      <Tray.Pages.Footer>
        <CreateWalletFlowFooter />
      </Tray.Pages.Footer>
    </Tray.Pages>
  );
};
