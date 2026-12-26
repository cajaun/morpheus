import type { ReactNode, Ref } from "react";
import { type TextInputProps, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, type TrayTextInputRef } from "react-native-morpheus";
import { useTrayTheme } from "@/features/how-it-works/theme";

export const SearchField = ({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) => {
  const theme = useTrayTheme();

  return (
    <View
      style={{
        alignItems: "center",
        backgroundColor: theme.surface,
        borderRadius: 18,
        flexDirection: "row",
        gap: 12,
        height: 54,
        marginTop: 20,
        paddingHorizontal: 18,
      }}
    >
      <SymbolView
        name="magnifyingglass"
        tintColor={theme.muted}
        size={19}
        weight="semibold"
      />
      <Tray.TextInput
        autoComplete="off"
        autoCorrect={false}
        clearButtonMode="while-editing"
        keyboardAppearance={theme.isDark ? "dark" : "light"}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={theme.muted}
        returnKeyType="search"
        selectionColor={theme.text}
        spellCheck={false}
        value={value}
        style={{
          color: theme.text,
          flex: 1,
          fontSize: 20,
          fontWeight: "500",
          height: 28,
          margin: 0,
          padding: 0,
        }}
      />
    </View>
  );
};

export const Field = ({
  lead,
  multiline = false,
  ...props
}: Omit<TextInputProps, "style"> & {
  // what the text belongs to, a flag or a button in front of it
  lead?: ReactNode;
  ref?: Ref<TrayTextInputRef>;
}) => {
  const theme = useTrayTheme();

  return (
    <View
      style={{
        alignItems: multiline ? "flex-start" : "center",
        backgroundColor: theme.surface,
        borderRadius: 22,
        flexDirection: "row",
        gap: 12,
        paddingHorizontal: 18,
        paddingVertical: 16,
      }}
    >
      {lead}
      <Tray.TextInput
        autoComplete="off"
        autoCorrect={false}
        keyboardAppearance={theme.isDark ? "dark" : "light"}
        multiline={multiline}
        placeholderTextColor={theme.muted}
        selectionColor={theme.text}
        spellCheck={false}
        {...props}
        style={{
          color: theme.text,
          flex: 1,
          fontSize: 20,
          fontWeight: "500",
          height: multiline ? 104 : 26,
          margin: 0,
          padding: 0,
          textAlignVertical: multiline ? "top" : "center",
        }}
      />
    </View>
  );
};

// a fullscreen page's one input, large text with room around it instead of a box
export const PageField = ({
  multiline = false,
  ...props
}: Omit<TextInputProps, "style">) => {
  const theme = useTrayTheme();

  return (
    <Tray.TextInput
      autoComplete="off"
      autoCorrect={false}
      keyboardAppearance={theme.isDark ? "dark" : "light"}
      multiline={multiline}
      placeholderTextColor={theme.placeholder}
      selectionColor={theme.text}
      spellCheck={false}
      {...props}
      style={{
        color: theme.text,
        fontSize: 23,
        fontWeight: "600",
        height: multiline ? 92 : 30,
        margin: 0,
        padding: 0,
        textAlignVertical: multiline ? "top" : "center",
      }}
    />
  );
};
