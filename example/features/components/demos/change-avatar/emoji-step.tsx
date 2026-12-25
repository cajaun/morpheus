import { useState } from "react";
import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { AVATAR_COLORS, EMOJI, PURPLE } from "./avatar";
import { styles } from "./styles";

const EmojiPreview = ({ color }: { color: string }) => (
  <View style={styles.previewContainer}>
    <View style={[styles.avatarPreview, { backgroundColor: color }]}>
      <Text style={styles.previewEmoji}>{EMOJI}</Text>
    </View>
    <View style={styles.editButton}>
      <SymbolView
        name="pencil"
        type="palette"
        tintColor="#000000"
        size={24}
        weight="bold"
      />
    </View>
  </View>
);

export const UseEmojiBody = () => {
  const { close } = useTrayNavigation();
  const [selectedColor, setSelectedColor] = useState<string>(AVATAR_COLORS[7]);

  return (
    <Tray.Body>
      <Tray.Section withAction style={styles.emojiSection}>
        <EmojiPreview color={selectedColor} />

        <View style={styles.colorGrid}>
          {AVATAR_COLORS.map((color) => {
            const selected = selectedColor === color;

            return (
              <PressableScale
                key={color}
                onPress={() => setSelectedColor(color)}
                style={styles.colorButton}
              >
                <View style={[styles.colorSwatch, { backgroundColor: color }]}>
                  {selected ? <View style={styles.selectedColorRing} /> : null}
                </View>
              </PressableScale>
            );
          })}
        </View>

        <Tray.PrimaryButton onPress={close} style={{ backgroundColor: PURPLE }}>
          <Text
            className="font-semibold text-white"
            style={trayDemoText.Button}
          >
            Save
          </Text>
        </Tray.PrimaryButton>
      </Tray.Section>
    </Tray.Body>
  );
};
