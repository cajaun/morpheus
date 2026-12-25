import type { ReactNode } from "react";
import { View } from "react-native";
import type { SFSymbol } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { Perk } from "@/features/how-it-works/kit/perk";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import type { CountryCode } from "@/features/how-it-works/parcel/countries";
import { FlagStack } from "@/features/how-it-works/parcel/flag";
import { useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

type Choice = {
  title: string;
  detail: string;
  icon?: SFSymbol;
  lead?: ReactNode;
};

// both flags start at the same place, so the titles line up
const FlagLead = ({ codes }: { codes: readonly CountryCode[] }) => (
  <View style={{ width: 62 }}>
    <FlagStack codes={codes} size={32} />
  </View>
);

const START: readonly Choice[] = [
  {
    title: "Abroad",
    detail: "30 countries",
    lead: <FlagLead codes={["ca", "gb"]} />,
  },
  {
    title: "In Jamaica",
    detail: "There the next day",
    lead: <FlagLead codes={["jm"]} />,
  },
];

const METHODS: readonly Choice[] = [
  { title: "From Home", detail: "We ring the bell", icon: "house" },
  { title: "From Work", detail: "We ask at reception", icon: "building.2" },
  {
    title: "Drop It at a Shop",
    detail: "No queue, no label",
    icon: "storefront",
  },
  { title: "Parcel Locker", detail: "Open day and night", icon: "lock" },
  {
    title: "Post Office",
    detail: "Any counter will take it",
    icon: "envelope",
  },
];

// a tap on a row moves on, so these steps need no footer
const ChoiceStep = ({ choices }: { choices: readonly Choice[] }) => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section>
        <Options>
          {choices.map((choice) => (
            <Option key={choice.title} {...choice} onPress={next} />
          ))}
        </Options>
      </Tray.Section>
    </Tray.Body>
  );
};

// the footer comes in with the third step and stays for the fourth, going back takes it out with the content
export const FooterArrivesTray = () => (
  <Tray.Root stepOptions={useTrayStepOptions()}>
    <Tray.Trigger haptics="feedback">
      <ExampleTrigger />
    </Tray.Trigger>

    <Tray.Step key="where">
      <StepHeader title="Where's It Going?" />
      <ChoiceStep choices={START} />
    </Tray.Step>

    <Tray.Step key="collect">
      <StepHeader title="Hand It Over" back />
      <ChoiceStep choices={METHODS} />
    </Tray.Step>

    <Tray.Step key="packing">
      <StepHeader title="Pack It Well" back />
      <Tray.Body>
        <Tray.Section>
          <Heading>If it rattles, add more paper</Heading>
          <Copy>
            Fill every gap so nothing can move, then tape all the edges. A box
            that's full keeps its shape.
          </Copy>
        </Tray.Section>
      </Tray.Body>
      <Tray.Footer exit="withContent">
        <Action label="Continue" />
      </Tray.Footer>
    </Tray.Step>

    <Tray.Step key="booked">
      <StepHeader title="You're Booked" back />
      <Tray.Body>
        <Tray.Section>
          <Heading>See you tomorrow</Heading>
          <Copy>
            We'll text you an hour before we come. Have these ready and it takes
            two minutes.
          </Copy>
          <Perk icon="shippingbox" title="The box, taped shut" />
          <Perk icon="mappin.and.ellipse" title="Their full address" />
          <Perk icon="phone" title="A phone number for them" />
          <Perk icon="list.bullet" title="A list of what's inside" />
        </Tray.Section>
      </Tray.Body>
      <Tray.Footer exit="withContent">
        <FinishAction label="Done" />
      </Tray.Footer>
    </Tray.Step>
  </Tray.Root>
);
