import { Text, View } from "react-native";
import { type SFSymbol, SymbolView } from "expo-symbols";
import {
  Tray,
  useTrayNavigation,
  useTrayNavigationState,
} from "react-native-morpheus";
import { TRAY_PRIMARY_BUTTON_HEIGHT } from "react-native-morpheus/constants";
import {
  Action,
  ActionLabel,
  FinishAction,
} from "@/features/how-it-works/kit/actions";
import { Group, Row } from "@/features/how-it-works/kit/group";
import { ScreenHeader } from "@/features/how-it-works/kit/screen-header";
import {
  HeaderAction,
  StepHeader,
} from "@/features/how-it-works/kit/step-header";
import {
  Copy,
  Heading,
  Note,
  ScreenTitle,
} from "@/features/how-it-works/kit/text";
import { CountryInfo } from "@/features/how-it-works/parcel/country-info";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import { KINGSTON, TORONTO } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import {
  FULL_SCREEN,
  useTrayStepOptions,
  useTrayTheme,
} from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { trayDemoText } from "@/shared/theme/tokens";

const EXPAND = {
  open: "expandFromTrigger",
  close: "collapseToTrigger",
  origin: "fullScreenFooter",
} as const;

const NextTask = ({ icon, title }: { icon: SFSymbol; title: string }) => {
  const theme = useTrayTheme();

  return (
    <View
      style={{
        alignItems: "center",
        flexDirection: "row",
        gap: 14,
        minHeight: 68,
        paddingHorizontal: 18,
      }}
    >
      <SymbolView
        name={icon}
        tintColor={theme.text}
        size={22}
        style={{ height: 26, width: 30 }}
      />
      <Text
        className="font-semibold"
        style={[trayDemoText.Title3, { color: theme.text }]}
      >
        {title}
      </Text>
    </View>
  );
};

// the flag beside a close button, this tray has no title bar
const TermsTop = () => {
  const { close } = useTrayNavigation();

  return (
    <View
      style={{
        alignItems: "flex-start",
        flexDirection: "row",
        justifyContent: "space-between",
        paddingBottom: 4,
      }}
    >
      <FlagBadge code="ca" icon="shippingbox.fill" />
      <HeaderAction icon="xmark" label="Close" onPress={close} />
    </View>
  );
};

const TermsFooter = () => {
  const { closeAndNextParentPage } = useTrayNavigation();

  return (
    <Tray.Footer>
      <Action label="Send Parcel" onPress={closeAndNextParentPage} />
    </Tray.Footer>
  );
};

const TERMS_FOOTER = <TermsFooter />;

// the first page's button is a tray of its own that grows out of it and keeps its label
const SendAction = () => {
  const theme = useTrayTheme();
  const stepOptions = useTrayStepOptions();
  const pageIndex = useTrayNavigationState((state) => state.pageIndex ?? 0);

  if (pageIndex > 0) {
    return <Action label="See Tracking" />;
  }

  return (
    <Tray.Nested
      footer={TERMS_FOOTER}
      stepOptions={stepOptions}
      transition={EXPAND}
      style={{
        alignItems: "center",
        backgroundColor: theme.action,
        borderRadius: TRAY_PRIMARY_BUTTON_HEIGHT / 2,
        height: TRAY_PRIMARY_BUTTON_HEIGHT,
        justifyContent: "center",
        width: "100%",
      }}
    >
      <Tray.Step key="terms">
        <Tray.Body>
          <Tray.Section>
            <TermsTop />
            <Heading>One last thing</Heading>
            <Copy>
              By sending this you confirm there's nothing inside that Canada
              turns back, like loose batteries, perfume or fresh food.
            </Copy>
            <Copy>
              If you're not sure, take it out. One item can hold up the whole
              parcel.
            </Copy>
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>
      <ActionLabel>Send Parcel</ActionLabel>
    </Tray.Nested>
  );
};

export const ExpandingNestedTray = () => {
  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="intro">
        <StepHeader title="Ready to Send" />
        <Tray.Body>
          <Tray.Section>
            <Route from={KINGSTON} to={TORONTO} />
            <Heading>One look before it goes</Heading>
            <Copy>
              Check the name and the address. They're hard to change once your
              parcel is on a plane.
            </Copy>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <Action label="Check Details" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="parcel" options={FULL_SCREEN}>
        <ScreenHeader
          progress
          closesFromAnyPage
          right={<CountryInfo code="ca" />}
        />
        <Tray.Pages>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="Look right?">
                  You can change any of this until we collect it.
                </ScreenTitle>
                <PlaceLine
                  code="ca"
                  title="Jordan Lee"
                  detail="48 Palmerston Ave, Toronto"
                />
                <Group>
                  <Row label="Arrives" value="In 4 days, by 4 PM" />
                  <Row label="Parcel" value="Medium box, 4 kg" />
                  <Row label="Total" value="$24" strong />
                </Group>
                <Note>You pay when the courier has your parcel.</Note>
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="It's booked">
                  The courier in Kingston comes tomorrow between 9 AM and noon.
                  Three things to do before then.
                </ScreenTitle>
                <Group>
                  <NextTask
                    icon="shippingbox.fill"
                    title="Pack it and tape it shut"
                  />
                  <NextTask icon="phone.fill" title="Keep your phone nearby" />
                  <NextTask icon="house.fill" title="Be home from 9 AM" />
                </Group>
              </Tray.Section>
            </Tray.Body>
          </Tray.Page>
        </Tray.Pages>
        <Tray.Footer>
          <SendAction />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step key="tracking">
        <StepHeader title="Tracking" />
        <Tray.Body>
          <Tray.Section>
            <Route
              from={KINGSTON}
              to={TORONTO}
              icon="shippingbox.fill"
              travelled={0.1}
            />
            <Heading>It starts tomorrow</Heading>
            <Copy>
              The box moves along the line as your parcel does. Jordan sees the
              same thing.
            </Copy>
            <Group>
              <Row label="Number" value="JM 4821 6094" />
              <Row label="Arrives" value="In 4 days" />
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
