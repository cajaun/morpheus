import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/shared/tray/actions";
import { Group, Row } from "@/shared/tray/group";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import {
  FieldForm,
  type FormField,
} from "@/features/how-it-works/parcel/field-form";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import { KEYBOARD, useTrayStepOptions } from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";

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
] as const satisfies readonly FormField[];

type Address = Partial<Record<(typeof FIELDS)[number]["key"], string>>;

export const ScrollableFormTray = () => {
  const [address, setAddress] = useState<Address>({});

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <DemoTrigger />

      <Tray.Step key="intro">
        <StepHeader title="New Address" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code="ca" icon="house.fill" />
            <Heading>Somewhere new in Canada</Heading>
            <Copy>
              Fill it in once and we keep it in your address book for next time.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Add the Address" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="address"
        options={{ ...KEYBOARD, keyboardType: "default" }}
      >
        <StepHeader title="Address" back />
        <FieldForm
          fields={FIELDS}
          values={address}
          scrollable
          onChange={(key, text) =>
            setAddress((current) => ({ ...current, [key]: text }))
          }
        />
        <Tray.Footer>
          <Action label="Save Address" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="saved">
        <StepHeader title="Saved" back />
        <Tray.Body>
          <Tray.Section>
            <PlaceLine
              code="ca"
              title={address.name?.trim() || "Justin Brown"}
              detail={`${address.city?.trim() || "Toronto"}, Canada`}
            />
            <Group>
              <Row
                label="Street"
                value={address.street?.trim() || "48 Palmerston Ave"}
              />
              <Row
                label="Postcode"
                value={address.postcode?.trim() || "M6J 2J4"}
              />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction label="Done" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
