import { useState } from "react";
import { Text, View } from "react-native";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { ListRow } from "@/features/how-it-works/kit/list";
import { Perk } from "@/features/how-it-works/kit/perk";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { ScreenList } from "@/features/how-it-works/kit/screen-list";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import type { CountryCode } from "@/features/how-it-works/parcel/countries";
import { Flag, FlagStack } from "@/features/how-it-works/parcel/flag";
import {
  FULL_SCREEN,
  useTrayStepOptions,
  useTrayTheme,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { trayDemoText } from "@/shared/theme/tokens";

const PEOPLE: readonly [name: string, city: string, country: CountryCode][] = [
  ["Jordan Lee", "Toronto", "ca"],
  ["Priya Shah", "London", "gb"],
  ["Tom Ellis", "New York", "us"],
  ["Ana Costa", "Lisbon", "pt"],
  ["Kofi Mensah", "Accra", "gh"],
  ["Lena Vogel", "Berlin", "de"],
  ["Omar Haddad", "Cairo", "eg"],
  ["Grace Kim", "Seoul", "kr"],
  ["Leo Martin", "Paris", "fr"],
  ["Nia Brown", "Montego Bay", "jm"],
  ["Yuki Tanaka", "Tokyo", "jp"],
  ["Sam Okoro", "Lagos", "ng"],
  ["Ella Berg", "Oslo", "no"],
  ["Marco Rossi", "Milan", "it"],
  ["Zoe Clarke", "Dublin", "ie"],
];

// shows whether the row is in, the row itself takes the tap
const AddLabel = ({ added }: { added: boolean }) => {
  const theme = useTrayTheme();
  const face = (label: string, color: string, visible: boolean) => (
    <Text
      className="font-semibold"
      style={[
        trayDemoText.Subheadline,
        { color, opacity: visible ? 1 : 0, position: "absolute" },
      ]}
    >
      {label}
    </Text>
  );

  return (
    <View
      style={{
        alignItems: "center",
        backgroundColor: added ? theme.surface : theme.action,
        borderRadius: 19,
        height: 38,
        justifyContent: "center",
        width: 92,
      }}
    >
      {face("Add", theme.onAction, !added)}
      {face("Added", theme.text, added)}
    </View>
  );
};

// a list that fills the page and runs on under the footer
export const FullScreenScrollableTray = () => {
  const [added, setAdded] = useState<string[]>(["Priya Shah"]);

  const toggle = (name: string) =>
    setAdded((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    );

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Address Book" />
        <Tray.Body>
          <Tray.Section>
            <FlagStack
              codes={PEOPLE.slice(0, 5).map(([, , country]) => country)}
            />
            <Heading>Send a few at once</Heading>
            <Copy>
              Everyone gets a parcel of their own, and one courier collects them
              all from you.
            </Copy>
            <Perk icon="house" title="One visit to your door" />
            <Perk icon="creditcard" title="One payment for all of them" />
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Choose People" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="people" options={FULL_SCREEN}>
        <ScreenHeader />
        <ScreenList
          title="Who's getting one?"
          detail="People you've sent to before, with their addresses filled in."
          hasFooter
        >
          {PEOPLE.map(([name, city, country]) => (
            <ListRow
              key={name}
              title={name}
              detail={city}
              lead={<Flag code={country} />}
              trailing={<AddLabel added={added.includes(name)} />}
              onPress={() => toggle(name)}
            />
          ))}
        </ScreenList>
        <Tray.Footer>
          <FinishAction
            label={added.length === 0 ? "Skip for Now" : "Continue"}
          />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
