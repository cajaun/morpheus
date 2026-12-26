import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { FinishAction } from "@/shared/tray/actions";
import { Field } from "@/shared/tray/fields";
import { Option, Options } from "@/shared/tray/option";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading, Note } from "@/shared/tray/text";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { KINGSTON, LISBON } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { KEYBOARD, useTrayStepOptions } from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";

const TrackStep = () => {
  const { close, next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <Route
          from={KINGSTON}
          to={LISBON}
          icon="shippingbox.fill"
          travelled={0.65}
        />
        <Heading>Find your parcel</Heading>
        <Copy>
          Look for the number on your receipt or in the text we sent you.
        </Copy>
        <Options>
          <Option icon="number" title="Type the Number" onPress={next} />
          <Option
            icon="barcode.viewfinder"
            title="Scan the Label"
            onPress={close}
          />
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

export const KeyboardEntryTray = () => {
  const [number, setNumber] = useState("");

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <DemoTrigger />

      <Tray.Step key="track">
        <StepHeader title="Track a Parcel" />
        <TrackStep />
      </Tray.Step>

      <Tray.Step
        key="number"
        options={{ ...KEYBOARD, keyboardType: "default" }}
      >
        <StepHeader title="Tracking Number" back />
        <Tray.Body>
          <Tray.Section>
            <Field
              autoCapitalize="characters"
              autoFocus
              clearButtonMode="while-editing"
              lead={<Flag code="jm" size={26} />}
              onChangeText={setNumber}
              placeholder="JM 4821 6094"
              value={number}
            />
            <Note>The first two letters are the country it left from.</Note>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction label="Track It" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
