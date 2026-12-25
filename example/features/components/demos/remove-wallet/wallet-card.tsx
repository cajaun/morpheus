import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { CARD_ADDRESS, WARNING_RED } from "./constants";

export const WalletCard = () => {
  return (
    <View
      style={{
        backgroundColor: WARNING_RED,
        borderRadius: 25,
        height: 240,
        justifyContent: "space-between",
        paddingBottom: 20,
        paddingHorizontal: 22,
        paddingTop: 24,
      }}
    >
      <View
        style={{
          alignItems: "flex-start",
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <SymbolView
          name="dog.fill"
          tintColor="#FFFFFF"
          size={40}
          weight="regular"
        />

        <View
          style={{
            alignItems: "center",
            flexDirection: "row",
            gap: 10,
          }}
        >
          <Text
            className="font-bold"
            style={{
              color: "#FFFFFF",
              fontSize: 18,
              lineHeight: 23,
            }}
          >
            {CARD_ADDRESS}
          </Text>
          <SymbolView
            name="square.on.square"
            tintColor="#FFFFFF"
            size={19}
            weight="regular"
          />
        </View>
      </View>

      <View
        style={{
          alignItems: "flex-end",
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Text
            className="font-bold"
            style={{
              color: "#FFFFFF",
              fontSize: 20,
              lineHeight: 25,
            }}
          >
            Testing
          </Text>
          <Text
            className="font-medium"
            style={{
              color: "rgba(255,255,255,0.72)",
              fontSize: 18,
              lineHeight: 22,
            }}
          >
            0 ETH
          </Text>
        </View>

        <PressableScale
          style={{
            alignItems: "center",
            backgroundColor: "#FFFFFF",
            borderRadius: 999,
            height: 34,
            justifyContent: "center",
            paddingHorizontal: 13,
          }}
        >
          <Text
            className="font-semibold"
            style={{
              color: WARNING_RED,
              fontSize: 17,
              lineHeight: 22,
            }}
          >
            Back Up Now
          </Text>
        </PressableScale>
      </View>
    </View>
  );
};
