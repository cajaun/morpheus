import { View } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { ActionLabel } from "@/shared/tray/actions";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import { NotificationCard } from "@/features/how-it-works/parcel/notification-card";
import { useTrayStepOptions, useTrayTheme } from "@/shared/tray/theme";
import { DemoTrigger } from "@/shared/demo/demo-trigger";

const TRANSITION = {
  open: "expandFromTrigger",
  close: "collapseToTrigger",
} as const;

const UpdatesFooter = () => {
  const theme = useTrayTheme();
  const { close } = useTrayNavigation();

  return (
    <Tray.Footer>
      <Tray.PrimaryButton
        onPress={close}
        style={{ backgroundColor: theme.action }}
      >
        <ActionLabel>Continue</ActionLabel>
      </Tray.PrimaryButton>
    </Tray.Footer>
  );
};

const FOOTER = <UpdatesFooter />;

export const ExpandFromTriggerTray = () => (
  <Tray.Root
    stepOptions={useTrayStepOptions()}
    footer={FOOTER}
    transition={TRANSITION}
  >
    <DemoTrigger label="Continue" matchesTray />

    <Tray.Step key="updates">
      <StepHeader title="Delivery Updates" />
      <Tray.Body>
        <Tray.Section>
          <View style={{ gap: 8, paddingBottom: 6 }}>
            <NotificationCard
              icon="shippingbox.fill"
              country="ca"
              title="Out for delivery"
              body="Arriving in Toronto by 4 PM"
              time="now"
            />
            <NotificationCard
              icon="airplane"
              country="jm"
              title="On the plane"
              body="It left Kingston on time"
              time="9:12"
            />
          </View>
          <Heading>Know where your parcel is</Heading>
          <Copy>
            We text you when it lands and when it's at the door. We stay quiet
            at night.
          </Copy>
        </Tray.Section>
      </Tray.Body>
    </Tray.Step>
  </Tray.Root>
);
