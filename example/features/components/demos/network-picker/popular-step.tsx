import { Text } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { trayDemoText } from "@/shared/theme/tokens";
import { NetworkBadge, NetworkCard, NetworkLabel } from "./network-card";
import { POPULAR_NETWORKS } from "./networks";

export const NetworkStep = () => {
  const { close, next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section style={{ gap: 12 }}>
        {POPULAR_NETWORKS.map((network) => (
          // picking a popular network finishes the flow
          <NetworkCard key={network.key} onPress={close}>
            <NetworkBadge network={network} />
            <NetworkLabel network={network} />
          </NetworkCard>
        ))}

        <NetworkCard onPress={next}>
          <Text
            className="font-bold"
            style={[trayDemoText.Title3, { flex: 1 }]}
          >
            More Networks
          </Text>
          <SymbolView
            name="chevron.right"
            type="palette"
            tintColor="#787878"
            size={16}
            weight="semibold"
          />
        </NetworkCard>
      </Tray.Section>
    </Tray.Body>
  );
};
