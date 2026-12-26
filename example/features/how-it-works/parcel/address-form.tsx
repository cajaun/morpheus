import { useRef } from "react";
import type { KeyboardTypeOptions, TextInputProps } from "react-native";
import { Tray, type TrayTextInputRef } from "react-native-morpheus";
import { Field } from "@/shared/tray/fields";

export type AddressField = {
  key: string;
  placeholder: string;
  capitalize?: TextInputProps["autoCapitalize"];
  keyboard?: KeyboardTypeOptions;
};

export const AddressForm = <Fields extends readonly AddressField[]>({
  fields,
  address,
  onChange,
}: {
  fields: Fields;
  address: Partial<Record<Fields[number]["key"], string>>;
  onChange: (key: Fields[number]["key"], text: string) => void;
}) => {
  const inputs = useRef<(TrayTextInputRef | null)[]>([]);

  return (
    <Tray.Body>
      <Tray.Section
        scrollable
        contentContainerStyle={{ gap: 10, paddingTop: 22 }}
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
              value={address[key] ?? ""}
            />
          );
        })}
      </Tray.Section>
    </Tray.Body>
  );
};
