import { useRef } from "react";
import type { KeyboardTypeOptions, TextInputProps } from "react-native";
import { Tray, type TrayTextInputRef } from "react-native-morpheus";
import { Field } from "@/features/how-it-works/kit/fields";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";

const FIELDS = [
  { key: "name", placeholder: "Full name", capitalize: "words" },
  { key: "street", placeholder: "Street and number", capitalize: "words" },
  { key: "apartment", placeholder: "Apartment", capitalize: "words" },
  { key: "city", placeholder: "City", capitalize: "words" },
  { key: "postcode", placeholder: "Postcode", capitalize: "characters" },
  { key: "phone", placeholder: "Phone number", keyboard: "phone-pad" },
  {
    key: "note",
    placeholder: "Anything the courier should know",
    capitalize: "sentences",
  },
] as const satisfies readonly {
  key: string;
  placeholder: string;
  capitalize?: TextInputProps["autoCapitalize"];
  keyboard?: KeyboardTypeOptions;
}[];

export type AddressKey = (typeof FIELDS)[number]["key"];

export type Address = Record<AddressKey, string>;

// the return key walks down the form, each field scrolls into view as it takes the keyboard
export const AddressForm = ({
  address,
  onChange,
}: {
  address: Address;
  onChange: (key: AddressKey, text: string) => void;
}) => {
  const inputs = useRef<(TrayTextInputRef | null)[]>([]);

  return (
    <Tray.Body>
      <Tray.Section
        scrollable
        contentContainerStyle={{ gap: 10, paddingTop: 22 }}
      >
        <PlaceLine code="ca" title="Canada" detail="At the door in 4 days" />
        {FIELDS.map((field, index) => {
          const isLast = index === FIELDS.length - 1;

          return (
            <Field
              key={field.key}
              ref={(input) => {
                inputs.current[index] = input;
              }}
              autoCapitalize={
                "capitalize" in field ? field.capitalize : undefined
              }
              autoFocus={index === 0}
              keyboardType={"keyboard" in field ? field.keyboard : undefined}
              onChangeText={(text) => onChange(field.key, text)}
              onSubmitEditing={() => inputs.current[index + 1]?.focus()}
              placeholder={field.placeholder}
              returnKeyType={isLast ? "done" : "next"}
              // the keyboard stays up on the way to the next field
              submitBehavior={isLast ? "blurAndSubmit" : "submit"}
              value={address[field.key]}
            />
          );
        })}
      </Tray.Section>
    </Tray.Body>
  );
};
