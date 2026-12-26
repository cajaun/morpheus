import { useState } from "react";
import type { SFSymbol } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { Action, FinishAction } from "@/features/how-it-works/kit/actions";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { Option, Options } from "@/features/how-it-works/kit/option";
import { PagesAction } from "@/features/how-it-works/kit/pages-action";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy, Heading, ScreenTitle } from "@/features/how-it-works/kit/text";
import { CountryInfo } from "@/features/how-it-works/parcel/country-info";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { KINGSTON, LONDON } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { FULL_SCREEN, useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

type Cover = {
  limit: string;
  detail: string;
  price: number;
  icon: SFSymbol;
};

const COVERS: readonly Cover[] = [
  {
    limit: "Up to $100",
    detail: "Comes with every parcel",
    price: 0,
    icon: "envelope",
  },
  {
    limit: "Up to $500",
    detail: "Phones and shoes, for $4",
    price: 4,
    icon: "iphone",
  },
  {
    limit: "Up to $1,000",
    detail: "Laptops and cameras, for $6",
    price: 6,
    icon: "laptopcomputer",
  },
  {
    limit: "Up to $2,500",
    detail: "Watches and art, for $12",
    price: 12,
    icon: "applewatch",
  },
];

const SHIPPING = 27;

// one page crossfades into the next while the header and the footer stay
export const FullScreenSequenceTray = () => {
  const [cover, setCover] = useState(COVERS[1]!);

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Parcel Cover" />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={LONDON} icon="checkmark.shield" />
            <Heading>Cover it before it flies</Heading>
            <Copy>
              Lost and broken parcels are rare. If it happens, you get the money
              back within a week.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Choose Cover" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="cover" options={FULL_SCREEN}>
        <ScreenHeader progress right={<CountryInfo code="gb" />} />
        <Tray.Pages>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="What's it worth?">
                  Go by what it costs to buy it again today.
                </ScreenTitle>
                <Options>
                  {COVERS.map((item) => (
                    <Option
                      key={item.limit}
                      lead={<FlagBadge code="gb" icon={item.icon} size={40} />}
                      title={item.limit}
                      detail={item.detail}
                      selected={item === cover}
                      onPress={() => setCover(item)}
                    />
                  ))}
                </Options>
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="Check it over">
                  You can change the cover until we collect your parcel.
                </ScreenTitle>
                <Route from={KINGSTON} to={LONDON} />
                <Group>
                  <Row label="Cover" value={cover.limit} />
                  <Row label="Shipping" value={`$${SHIPPING}`} />
                  <Row
                    label="Cover price"
                    value={cover.price === 0 ? "Free" : `$${cover.price}`}
                  />
                  <Row
                    label="Total"
                    value={`$${SHIPPING + cover.price}`}
                    strong
                  />
                </Group>
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
        </Tray.Pages>
        <Tray.Footer>
          <PagesAction labels={["Continue", "Add Cover"]} />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="covered">
        <StepHeader title="You're Covered" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code="gb" icon="checkmark.shield.fill" />
            <Heading>Safe all the way to London</Heading>
            <Copy>
              Take a photo of what's inside before you tape it shut. That's all
              we need if something goes wrong.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction label="Done" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
