import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action } from "@/shared/tray/actions";
import { Group, Row } from "@/shared/tray/group";
import { Option, Options } from "@/shared/tray/option";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import { KINGSTON, TORONTO } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { useTrayStepOptions } from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";

const HandoverStep = () => {
  const { close } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <PlaceLine
          code="jm"
          title="It's in Kingston"
          detail="At the depot since this morning"
        />
        <Options>
          <Option
            icon="house"
            title="Bring It to Me"
            detail="Tomorrow, before noon"
            onPress={close}
          />
          <Option
            icon="storefront"
            title="I'll Pick It Up"
            detail="Ready today, open until 8 PM"
            onPress={close}
          />
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

export const FooterExitTray = () => {
  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <DemoTrigger />

      <Tray.Step key="arrived">
        <StepHeader title="It's Here" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code="jm" icon="checkmark" />
            <Heading>Justin sent you a parcel</Heading>
            <Copy>
              It landed in Kingston this morning and cleared customs. You have
              nothing left to pay.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="See Details" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="details">
        <StepHeader title="Your Parcel" back />
        <Tray.Body>
          <Tray.Section>
            <Route from={TORONTO} to={KINGSTON} />
            <Copy>Four days on the way, and one day early.</Copy>
            <Group>
              <Row label="From" value="Justin Brown" />
              <Row label="Parcel" value="Medium box" />
              <Row label="Weight" value="4 kg" />
              <Row label="Inside" value="Clothes, books" />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Get My Parcel" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="handover">
        <StepHeader title="Last Step" back />
        <HandoverStep />
      </Tray.Step>
    </Tray.Root>
  );
};
