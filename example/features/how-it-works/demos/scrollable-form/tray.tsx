import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/shared/tray/actions";
import { Group, Row } from "@/shared/tray/group";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import { KEYBOARD, useTrayStepOptions } from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";
import { AddressForm, type Address, type AddressKey } from "./address-form";

const EMPTY: Address = {
  name: "",
  street: "",
  apartment: "",
  city: "",
  postcode: "",
  phone: "",
  note: "",
};

export const ScrollableFormTray = () => {
  const [address, setAddress] = useState(EMPTY);

  const change = (key: AddressKey, text: string) =>
    setAddress((current) => ({ ...current, [key]: text }));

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
        <AddressForm address={address} onChange={change} />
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
              title={address.name.trim() || "Jordan Lee"}
              detail={`${address.city.trim() || "Toronto"}, Canada`}
            />
            <Group>
              <Row
                label="Street"
                value={address.street.trim() || "48 Palmerston Ave"}
              />
              <Row
                label="Postcode"
                value={address.postcode.trim() || "M6J 2J4"}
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
