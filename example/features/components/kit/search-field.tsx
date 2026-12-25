import {
  type StyleProp,
  type TextInputProps,
  View,
  type ViewStyle,
} from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { trayDemoColors } from "@/shared/theme/tokens";
import { trayTextInputStyle } from "./input-styles";

// no autoFocus, the keyboard only comes up when the field is tapped
export const SearchField = ({
  style,
  ...input
}: Pick<
  TextInputProps,
  "autoCapitalize" | "onChangeText" | "placeholder" | "value"
> & {
  style?: StyleProp<ViewStyle>;
}) => (
  <View
    style={[
      {
        alignItems: "center",
        backgroundColor: trayDemoColors.fieldBackground,
        borderRadius: 20,
        flexDirection: "row",
        gap: 12,
        height: 56,
        paddingHorizontal: 18,
      },
      style,
    ]}
  >
    <SymbolView
      name="magnifyingglass"
      type="palette"
      tintColor={trayDemoColors.mutedText}
      size={20}
      weight="semibold"
    />
    <Tray.TextInput
      {...input}
      placeholderTextColor={trayDemoColors.secondaryText}
      autoCorrect={false}
      autoComplete="off"
      clearButtonMode="while-editing"
      returnKeyType="search"
      spellCheck={false}
      style={{ ...trayTextInputStyle, flex: 1, height: 28 }}
    />
  </View>
);
