import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action } from "@/features/how-it-works/kit/actions";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import { KINGSTON, TORONTO } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

// the last step's rows are its buttons, so it has no footer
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

// the first two steps share a footer, it leaves with the second one's content as the tray gets short again
export const FooterExitTray = () => {
  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="arrived">
        <StepHeader title="It's Here" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code="jm" icon="checkmark" />
            <Heading>Jordan sent you a parcel</Heading>
            <Copy>
              It landed in Kingston this morning and it's already through
              customs. There's nothing left to pay.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer exit="withContent">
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
              <Row label="From" value="Jordan Lee" />
              <Row label="Parcel" value="Medium box" />
              <Row label="Weight" value="4 kg" />
              <Row label="Inside" value="Clothes, books" />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer exit="withContent">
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
