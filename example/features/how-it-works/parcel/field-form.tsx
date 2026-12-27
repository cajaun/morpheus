import { type ReactNode, useRef } from "react";
import type { KeyboardTypeOptions, TextInputProps } from "react-native";
import { Tray, type TrayTextInputRef } from "react-native-morpheus";
import { Field } from "@/shared/tray/fields";

const FORM_STYLE = { gap: 10, paddingTop: 22 } as const;

export type FormField = {
  key: string;
  placeholder: string;
  capitalize?: TextInputProps["autoCapitalize"];
  keyboard?: KeyboardTypeOptions;
};

export const FieldForm = <Fields extends readonly FormField[]>({
  fields,
  values,
  onChange,
  scrollable = false,
  children,
}: {
  fields: Fields;
  values: Partial<Record<Fields[number]["key"], string>>;
  onChange: (key: Fields[number]["key"], text: string) => void;
  scrollable?: boolean;
  children?: ReactNode;
}) => {
  const inputs = useRef<(TrayTextInputRef | null)[]>([]);

  return (
    <Tray.Body>
      <Tray.Section
        scrollable={scrollable}
        style={scrollable ? undefined : FORM_STYLE}
        contentContainerStyle={FORM_STYLE}
      >
        {fields.map((field, index) => {
          const isLast = index === fields.length - 1;
          const key: Fields[number]["key"] = field.key;

          return (
            <Field
              key={key}
              ref={(input) => {
                inputs.current[index] = input;
              }}
              autoCapitalize={field.capitalize}
              autoFocus={index === 0}
              keyboardType={field.keyboard}
              onChangeText={(text) => onChange(key, text)}
              onSubmitEditing={() => inputs.current[index + 1]?.focus()}
              placeholder={field.placeholder}
              returnKeyType={isLast ? "done" : "next"}
              submitBehavior={isLast ? "blurAndSubmit" : "submit"}
              value={values[key] ?? ""}
            />
          );
        })}
        {children}
      </Tray.Section>
    </Tray.Body>
  );
};
