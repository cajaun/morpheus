import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { BACKUP_MUTED_TEXT, BACKUP_PURPLE } from "./constants";

export const BackupInfoStep = () => {
  const { close } = useTrayNavigation();

  return (
    <Tray.Body style={{ paddingHorizontal: 0 }}>
      <View
        style={{
          alignItems: "flex-start",
          flexDirection: "row",
          justifyContent: "space-between",
          paddingHorizontal: 28,
          paddingTop: 24,
        }}
      >
        <View
          style={{
            alignItems: "flex-start",
            height: 68,
            justifyContent: "center",
            width: 68,
          }}
        >
          <SymbolView
            name="checkmark.icloud"
            size={64}
            tintColor="#9B9C9F"
            weight="thin"
          />
        </View>

        <View style={{ alignItems: "flex-end" }}>
          <PressableScale
            onPress={close}
            style={{
              alignItems: "center",
              backgroundColor: "#F5F5F8",
              borderRadius: 999,
              height: 36,
              justifyContent: "center",
              width: 36,
            }}
          >
            <SymbolView
              name="xmark"
              size={18}
              weight="bold"
              tintColor="#96979A"
            />
          </PressableScale>
        </View>
      </View>

      <Tray.Section
        style={{
          gap: 12,
          paddingHorizontal: 28,
        }}
      >
        <Text
          className="font-semibold"
          style={{
            color: "#25272D",
            fontSize: 28,
            letterSpacing: 0.1,
            lineHeight: 31,
          }}
        >
          An existing iCloud{"\n"}Backup is available
        </Text>

        <View style={{ gap: 12 }}>
          <Text
            className="font-medium"
            style={{
              color: BACKUP_MUTED_TEXT,
              fontSize: 20,
              letterSpacing: 0.1,
              lineHeight: 28,
            }}
          >
            You’ve already enabled iCloud Backup for at least one of your other
            wallets.
          </Text>

          <Text
            className="font-medium"
            style={{
              color: BACKUP_MUTED_TEXT,
              letterSpacing: 0.1,
              fontSize: 20,
              lineHeight: 28,
            }}
          >
            On the next step, simply enter your existing password to add your
            new wallet to your current iCloud Backup.
          </Text>
        </View>
      </Tray.Section>
    </Tray.Body>
  );
};

export const BackupInfoFooter = () => {
  const { close } = useTrayNavigation();

  return (
    <Tray.Footer style={{ width: "100%" }}>
      <View style={{ width: "100%" }}>
        <PressableScale
          onPress={close}
          style={{
            alignItems: "center",
            backgroundColor: BACKUP_PURPLE,
            borderRadius: 50,
            height: 50,
            justifyContent: "center",
            width: "100%",
          }}
        >
          <Text className="text-white font-bold" style={trayDemoText.Button}>
            Continue
          </Text>
        </PressableScale>
      </View>
    </Tray.Footer>
  );
};
