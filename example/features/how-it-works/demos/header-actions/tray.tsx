import { useState } from "react";
import { View } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { Perk } from "@/features/how-it-works/kit/perk";
import {
  HeaderAction,
  StepHeader,
} from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, Note } from "@/features/how-it-works/kit/text";
import { useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { BoxPicture } from "./box-picture";
import { ChoiceRow } from "./choice-row";

const BOXES = [
  {
    label: "S",
    size: "20 × 15 × 10 cm",
    fits: "A phone or a book",
    scale: 0.55,
  },
  { label: "M", size: "35 × 25 × 15 cm", fits: "A pair of shoes", scale: 0.7 },
  { label: "L", size: "45 × 35 × 25 cm", fits: "A winter coat", scale: 0.85 },
  { label: "XL", size: "60 × 45 × 35 cm", fits: "A microwave", scale: 1 },
] as const;

const WEIGHTS = ["2 kg", "5 kg", "10 kg", "20 kg"] as const;

// the right button steps on to an explanation, back from there returns to the box
const InfoAction = () => {
  const { next } = useTrayNavigation();

  return <HeaderAction icon="info" label="How to measure" onPress={next} />;
};

const BackAction = () => {
  const { back } = useTrayNavigation();

  return <Action label="Got It" onPress={back} />;
};

const StartStep = () => {
  const { close, next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <Heading>How big is it?</Heading>
        <Copy>
          The price depends on size and weight. A good guess is fine, we measure
          it again when we collect it.
        </Copy>
        <Options>
          <Option
            icon="shippingbox"
            title="Choose a Box"
            detail="Four sizes, up to 20 kg"
            onPress={next}
          />
          <Option
            icon="doc.text"
            title="It's Just Papers"
            detail="One price for any envelope"
            onPress={close}
          />
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

// the header holds back on the left and an action of the step's own on the right
export const HeaderActionsTray = () => {
  const [box, setBox] = useState(1);
  const [weight, setWeight] = useState(1);
  const { fits, scale, size } = BOXES[box]!;

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="start">
        <StepHeader title="Parcel Size" />
        <StartStep />
      </Tray.Step>

      <Tray.Step key="box">
        <StepHeader title="Your Box" back right={<InfoAction />} />
        <Tray.Body>
          <Tray.Section style={{ gap: 14 }}>
            <BoxPicture scale={scale} />
            <View style={{ alignItems: "center", gap: 2 }}>
              <Heading>{fits}</Heading>
              <Note>{size}</Note>
            </View>
            <ChoiceRow
              labels={BOXES.map(({ label }) => label)}
              selected={box}
              onSelect={setBox}
            />
            <ChoiceRow
              labels={WEIGHTS}
              selected={weight}
              onSelect={setWeight}
            />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer exit="withContent">
          <FinishAction label="Use This Box" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="info">
        <StepHeader title="How to Measure" back />
        <Tray.Body>
          <Tray.Section>
            <Heading>Measure the outside</Heading>
            <Copy>
              Close the box first, then measure its longest side, its width and
              its height.
            </Copy>
            <Perk icon="ruler" title="Round up to the next centimetre" />
            <Perk icon="scalemass" title="Weigh it on a bathroom scale" />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <BackAction />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
