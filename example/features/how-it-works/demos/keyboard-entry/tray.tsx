import { useState } from "react";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { FinishAction } from "@/features/how-it-works/kit/actions";
import { Field } from "@/features/how-it-works/kit/fields";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, Note } from "@/features/how-it-works/kit/text";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { KINGSTON, LISBON } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { KEYBOARD, useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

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
        <Heading>Where's your parcel?</Heading>
        <Copy>
          The number is on your receipt and in the text we sent when we
          collected it.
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
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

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
        <Tray.Footer exit="withContent">
          <FinishAction label="Track It" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
