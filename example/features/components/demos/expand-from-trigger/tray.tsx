import { Text, View } from "react-native";
import { Tray } from "react-native-morpheus";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDemoTheme } from "@/shared/theme/demo-theme";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { BackupInfoFooter, BackupInfoStep } from "./backup-step";
import {
  BACKUP_PURPLE,
  TRIGGER_BOTTOM_GAP,
  TRIGGER_SIDE_MARGIN,
} from "./constants";

const BackupTriggerButton = ({
  label,
  onPress,
}: {
  label: string;
  onPress?: () => void;
}) => (
  <PressableScale
    onPress={onPress}
    style={{
      alignItems: "center",
      backgroundColor: BACKUP_PURPLE,
      borderRadius: 50,
      height: 50,
      justifyContent: "center",
      width: "100%",
    }}
  >
    <Text className="text-white font-bold" style={trayDemoText.Button}>
      {label}
    </Text>
  </PressableScale>
);

const BackupInfoTrigger = () => (
  // the trigger spans its container, the tray starts on whatever frame that gives it
  <Tray.Trigger haptics="feedback" style={{ alignSelf: "stretch" }}>
    <BackupTriggerButton label="Continue" />
  </Tray.Trigger>
);

export const ExpandFromTriggerDemo = () => {
  const { bottom } = useSafeAreaInsets();
  const theme = useDemoTheme();

  return (
    <View style={{ backgroundColor: theme.background, flex: 1 }}>
      <Tray.Root
        stepOptions={{
          className: "bg-white",
          footerStyle: { backgroundColor: trayDemoColors.white },
        }}
        footer={<BackupInfoFooter />}
        transition={{ open: "expandFromTrigger", close: "collapseToTrigger" }}
      >
        <Tray.Step>
          <BackupInfoStep />
        </Tray.Step>
        <View
          style={{
            alignItems: "center",
            bottom: bottom + TRIGGER_BOTTOM_GAP,
            left: TRIGGER_SIDE_MARGIN,
            position: "absolute",
            right: TRIGGER_SIDE_MARGIN,
          }}
        >
          <BackupInfoTrigger />
        </View>
      </Tray.Root>
    </View>
  );
};
