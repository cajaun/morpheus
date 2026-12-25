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
import { InfoTop, StepHeader } from "@/features/how-it-works/kit/step-header";
import {
  Copy,
  Heading,
  Note,
  ScreenTitle,
} from "@/features/how-it-works/kit/text";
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
    return <FinishAction label="Done" />;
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
            <InfoTop icon="hand.raised" />
            <Heading>One last thing</Heading>
            <Copy>
              By sending this you confirm there's nothing inside we can't carry,
              like loose batteries, perfume or fresh food.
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

export const FullScreenWithExpandingTray = () => {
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
        <ScreenHeader closesFromAnyPage />
        <Tray.Pages>
          <Tray.Page className="flex-1">
            <Tray.Body style={{ flex: 1 }}>
              <Tray.Section>
                <ScreenTitle title="Look right?">
                  You can change any of this until we collect it.
                </ScreenTitle>
                <Group>
                  <Row label="To" value="Jordan Lee" />
                  <Row label="Address" value="48 Palmerston Ave" />
                  <Row label="City" value="Toronto, Canada" />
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
                  The courier comes tomorrow between 9 AM and 12 PM. Three
                  things to do before then.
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
    </Tray.Root>
  );
};
