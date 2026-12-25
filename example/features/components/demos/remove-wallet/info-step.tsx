import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { DARK_TEXT, MUTED_TEXT } from "./constants";

export const RemoveWalletInfoStep = () => {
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
            alignItems: "center",
            height: 68,
            justifyContent: "center",
            width: 68,
          }}
        >
          <View
            style={{
              alignItems: "center",
              borderColor: "#FF4353",
              borderRadius: 24,
              borderWidth: 3,
              height: 48,
              justifyContent: "center",
              width: 48,
            }}
          >
            <Text
              className="font-bold"
              style={{
                color: "#FF4353",
                fontSize: 31,
                lineHeight: 34,
              }}
            >
              !
            </Text>
          </View>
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
              tintColor="#96979A"
              size={18}
              weight="bold"
            />
          </PressableScale>
        </View>
      </View>

      <Tray.Section style={{ gap: 12, paddingHorizontal: 28 }}>
        <View style={{ gap: 12 }}>
          <Text
            className="font-bold"
            style={{
              color: DARK_TEXT,
              fontSize: 25,
              lineHeight: 31,
              letterSpacing: 0.1,
            }}
          >
            Are you sure?
          </Text>

          <Text
            className="font-medium"
            style={{
              color: MUTED_TEXT,
              fontSize: 20,
              lineHeight: 28,
              letterSpacing: 0.1,
            }}
          >
            You haven't backed up your wallet yet. If you remove it, you could
            lose access forever. We suggest tapping Cancel and backing up your
            wallet first with a valid recovery method.
          </Text>
        </View>
      </Tray.Section>
    </Tray.Body>
  );
};
