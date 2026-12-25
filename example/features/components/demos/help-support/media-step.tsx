import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { flowAttachmentCopy } from "./constants";
import type { HelpKind } from "./types";

export const AttachMediaStep = ({ flow }: { flow: HelpKind }) => {
  const helperCopy = flowAttachmentCopy[flow];

  return (
    <Tray.Body>
      <Tray.Section style={{ gap: 20 }}>
        <View
          style={{
            minHeight: 260,
            borderRadius: 28,
            borderWidth: 1,
            borderColor: "#F0F1F4",
            backgroundColor: "#FCFCFD",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 28,
            paddingVertical: 32,
            gap: 18,
          }}
        >
          <View
            style={{
              width: 84,
              height: 84,
              borderRadius: 26,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#F6F7FA",
            }}
          >
            <SymbolView
              name="photo.badge.plus"
              tintColor="#E0E3E7"
              size={48}
              weight="medium"
            />
          </View>

          <Text
            className="font-medium text-[#C9CDD2]"
            style={{
              fontSize: 18,
              lineHeight: 24,
              textAlign: "center",
            }}
          >
            {helperCopy}
          </Text>
        </View>
      </Tray.Section>
    </Tray.Body>
  );
};
