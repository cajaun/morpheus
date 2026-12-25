import { View } from "react-native";
import { Tray } from "react-native-morpheus";
import { TRAY_PRIMARY_BUTTON_HEIGHT } from "react-native-morpheus/constants";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { trayDemoColors } from "@/shared/theme/tokens";
import { BackupWarning } from "./backup-warning";
import {
  BACKUP_WARNING_GAP,
  TRIGGER_BOTTOM_GAP,
  TRIGGER_SIDE_MARGIN,
} from "./constants";
import { WarningFooter, WarningTrigger } from "./controls";
import { RemoveWalletInfoStep } from "./info-step";
import { RemoveWalletPage } from "./page";

export const RemoveWalletWarningTray = () => {
  const { bottom, top } = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <RemoveWalletPage topInset={top} />

      {/* the warning sits on the page directly above the trigger, the opening tray covers both */}
      <View
        style={{
          bottom:
            bottom +
            TRIGGER_BOTTOM_GAP +
            TRAY_PRIMARY_BUTTON_HEIGHT +
            BACKUP_WARNING_GAP,
          left: 26,
          position: "absolute",
          right: 26,
        }}
      >
        <BackupWarning />
      </View>

      <Tray.Root
        stepOptions={{
          className: "bg-white",
          footerStyle: { backgroundColor: trayDemoColors.white },
        }}
        footer={<WarningFooter />}
        transition={{
          open: "expandFromTrigger",
          close: "collapseToTrigger",
        }}
      >
        <Tray.Step>
          <RemoveWalletInfoStep />
        </Tray.Step>

        <View
          style={{
            bottom: bottom + TRIGGER_BOTTOM_GAP,
            alignItems: "center",
            left: TRIGGER_SIDE_MARGIN,
            position: "absolute",
            right: TRIGGER_SIDE_MARGIN,
          }}
        >
          <WarningTrigger />
        </View>
      </Tray.Root>
    </View>
  );
};
