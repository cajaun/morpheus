import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { MUTED_TEXT } from "./constants";

export const BackupWarning = () => {
  return (
    <View
      style={{
        alignItems: "center",
        borderColor: "#F0F0F3",
        borderRadius: 28,
        borderStyle: "dashed",
        borderWidth: 2,
        justifyContent: "center",
        paddingHorizontal: 20,
        paddingVertical: 16,
      }}
    >
      <View
        style={{
          alignItems: "center",
          backgroundColor: "#FFFFFF",
          left: 0,
          paddingHorizontal: 5,
          position: "absolute",
          right: 0,
          top: -12,
        }}
      >
        <SymbolView
          name="exclamationmark.triangle.fill"
          tintColor="#E7E7EB"
          size={20}
          weight="regular"
        />
      </View>

      <Text
        className="font-medium"
        style={{
          color: MUTED_TEXT,
          fontSize: 14,
          lineHeight: 20,
          textAlign: "center",
        }}
      >
        Make sure you’ve backed up your wallet manually or{"\n"}
        with iCloud, otherwise you will lose access forever.
      </Text>
    </View>
  );
};
