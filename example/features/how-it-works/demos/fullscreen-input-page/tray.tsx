import { useState } from "react";
import type { SFSymbol } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { PageField } from "@/features/how-it-works/kit/fields";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { PagesAction } from "@/features/how-it-works/kit/pages-action";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, ScreenTitle } from "@/features/how-it-works/kit/text";
import { CountryInfo } from "@/features/how-it-works/parcel/country-info";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import {
  FULL_SCREEN_KEYBOARD,
  useTrayStepOptions,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

type Paper = { title: string; detail: string; icon: SFSymbol };

const PAPERS: readonly Paper[] = [
  { title: "Brown Paper", detail: "Tied with string", icon: "shippingbox" },
  { title: "Striped", detail: "Black and white", icon: "line.3.horizontal" },
  { title: "Dots", detail: "With a big ribbon", icon: "circle.grid.3x3" },
];

// the next page has nothing to type in, so the keyboard leaves as the page does
const INPUT_PAGES = [0];

export const FullScreenInputPageTray = () => {
  const [name, setName] = useState("");
  const [paper, setPaper] = useState(PAPERS[0]!);

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Gift Wrap" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code="gb" icon="gift.fill" />
            <Heading>Make it a present</Heading>
            <Copy>
              We wrap it at the depot, after customs has had a look inside. It
              adds $4 and no extra days.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key="wrap"
        options={{ ...FULL_SCREEN_KEYBOARD, keyboardType: "default" }}
      >
        <ScreenHeader progress right={<CountryInfo code="gb" />} />
        <Tray.Pages>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="Who's it from?">
                  This goes on the tag. Nicknames are welcome.
                </ScreenTitle>
                <PageField
                  autoCapitalize="words"
                  autoFocus
                  onChangeText={setName}
                  placeholder="Andre and Mia"
                  value={name}
                />
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="Pick the paper">
                  All of it is recycled, and all of it tears nicely.
                </ScreenTitle>
                <Options>
                  {PAPERS.map((item) => (
                    <Option
                      key={item.title}
                      {...item}
                      selected={item === paper}
                      onPress={() => setPaper(item)}
                    />
                  ))}
                </Options>
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
        </Tray.Pages>
        <Tray.Footer>
          <PagesAction
            labels={["Continue", "Wrap It"]}
            inputPages={INPUT_PAGES}
          />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="wrapped">
        <StepHeader title="All Wrapped" />
        <Tray.Body>
          <Tray.Section>
            <PlaceLine
              code="gb"
              title="Priya Shah"
              detail="London, United Kingdom"
            />
            <Group>
              <Row label="From" value={name.trim() || "Someone nice"} />
              <Row label="Paper" value={paper.title} />
              <Row label="Gift wrap" value="$4" />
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
