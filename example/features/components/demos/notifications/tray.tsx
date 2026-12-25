import { useState } from "react";
import { Switch, Text, View } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { StepHeader } from "@/features/components/kit/step-header";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { trayDemoText } from "@/shared/theme/tokens";

const PURPLE = "#9896F8";

const NotificationsBody = () => {
  const { close } = useTrayNavigation();
  const [enabled, setEnabled] = useState(true);

  return (
    <Tray.Body>
      <Tray.Section withAction>
        <View
          className="flex-row items-center justify-between rounded-3xl"
          style={styles.notificationRow}
        >
          <Text
            className="font-semibold text-black"
            style={trayDemoText.Title2}
          >
            Allow Notifications
          </Text>
          <View style={styles.switchSlot}>
            <Switch
              accessibilityLabel="Allow Notifications"
              ios_backgroundColor="#D1D1D6"
              onValueChange={setEnabled}
              thumbColor="#FFFFFF"
              trackColor={{ false: "#D1D1D6", true: PURPLE }}
              value={enabled}
            />
          </View>
        </View>

        <Tray.PrimaryButton onPress={close} style={{ backgroundColor: PURPLE }}>
          <Text
            className="font-semibold text-white"
            style={trayDemoText.Button}
          >
            Done
          </Text>
        </Tray.PrimaryButton>
      </Tray.Section>
    </Tray.Body>
  );
};

export const NotificationsTray = () => (
  <Tray.Root
    stepOptions={{
      className: "bg-white",
      footerStyle: { backgroundColor: "#FFFFFF" },
    }}
  >
    <Tray.Trigger haptics="feedback">
      <ExampleTrigger />
    </Tray.Trigger>

    <Tray.Step>
      <StepHeader title="Notifications" />
      <NotificationsBody />
    </Tray.Step>
  </Tray.Root>
);

const styles = {
  notificationRow: {
    backgroundColor: "#F7F7F7",
    height: 64,
    paddingHorizontal: 16,
  },
  switchSlot: {
    alignItems: "center",
    justifyContent: "center",
  },
} as const;
