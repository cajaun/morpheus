import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/shared/tray/actions";
import { Group, Row } from "@/shared/tray/group";
import { ListRow } from "@/shared/tray/list";
import { Perk } from "@/shared/tray/perk";
import { ScreenHeader } from "@/shared/tray/screen-header";
import { ScreenList } from "@/shared/tray/screen-list";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import type { CountryCode } from "@/features/how-it-works/parcel/countries";
import { Flag, FlagStack } from "@/features/how-it-works/parcel/flag";
import { FULL_SCREEN, useTrayStepOptions } from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";

const PEOPLE: readonly [name: string, city: string, country: CountryCode][] = [
  ["Justin Brown", "Toronto", "ca"],
  ["Priya Shah", "London", "gb"],
  ["Tom Ellis", "New York", "us"],
  ["Ana Costa", "Lisbon", "pt"],
  ["Rafael Lima", "Recife", "br"],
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

export const FullScreenListTray = () => {
  const [picked, setPicked] = useState<string[]>([
    "Justin Brown",
    "Priya Shah",
  ]);

  const countries = [
    ...new Set(
      PEOPLE.filter(([name]) => picked.includes(name)).map(
        ([, , country]) => country,
      ),
    ),
  ].slice(0, 5);

  const toggle = (name: string) =>
    setPicked((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    );

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <DemoTrigger />

      <Tray.Step key="intro">
        <StepHeader title="Address Book" />
        <Tray.Body>
          <Tray.Section>
            <FlagStack
              codes={PEOPLE.slice(0, 5).map(([, , country]) => country)}
            />
            <Heading>Send a few at once</Heading>
            <Copy>
              Each person gets their own parcel, and one courier collects them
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
          title="Pick the people"
          detail="People you've sent to before, with their addresses filled in."
          hasFooter
        >
          {PEOPLE.map(([name, city, country]) => (
            <ListRow
              key={name}
              title={name}
              detail={city}
              lead={<Flag code={country} />}
              selected={picked.includes(name)}
              onPress={() => toggle(name)}
            />
          ))}
        </ScreenList>
        <Tray.Footer>
          <Action label={picked.length === 0 ? "Skip for Now" : "Continue"} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="parcels">
        <StepHeader title="Your Parcels" back />
        <Tray.Body>
          <Tray.Section>
            <FlagStack codes={countries.length === 0 ? ["jm"] : countries} />
            <Heading>
              {picked.length === 0
                ? "Nobody yet"
                : picked.length === 1
                  ? "One parcel to send"
                  : `${picked.length} parcels to send`}
            </Heading>
            <Copy>
              Put a name on each box. The courier matches them to the addresses
              at your door.
            </Copy>
            <Group>
              <Row label="Collection" value="Tomorrow" />
              <Row label="Boxes" value={`${picked.length}`} />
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
