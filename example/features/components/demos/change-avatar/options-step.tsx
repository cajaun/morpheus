import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { styles } from "./styles";

const AvatarActionRow = ({
  icon,
  label,
  onPress,
}: {
  icon: ReactNode;
  label: string;
  onPress: () => void;
}) => (
  <PressableScale onPress={onPress} style={styles.actionCard}>
    <View style={styles.actionIcon}>{icon}</View>
    <Text className="font-semibold text-black" style={trayDemoText.Title2}>
      {label}
    </Text>
  </PressableScale>
);

export const ChangeAvatarOptionsStep = () => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section style={styles.optionsSection}>
        <AvatarActionRow
          icon={
            <SymbolView
              name="camera.fill"
              type="palette"
              tintColor="#858585"
              size={42}
              weight="semibold"
            />
          }
          label="Take Photo"
          onPress={() => {}}
        />
        <AvatarActionRow
          icon={
            <SymbolView
              name="photo.on.rectangle.angled"
              type="palette"
              tintColor="#858585"
              size={42}
              weight="semibold"
            />
          }
          label="Choose Photo"
          onPress={() => {}}
        />
        <AvatarActionRow
          icon={<Text style={styles.actionEmoji}>🙂</Text>}
          label="Choose Emoji"
          onPress={next}
        />
      </Tray.Section>
    </Tray.Body>
  );
};
