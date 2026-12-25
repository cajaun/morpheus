import { SymbolView } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import {
  TRAY_HEADER_CLOSE_BUTTON_SIZE,
  TRAY_HEADER_CLOSE_ICON_SIZE,
} from "react-native-morpheus/constants";
import { OnboardingPageHeader as SharedOnboardingPageHeader } from "@/features/components/kit/page-header";
import { OnboardingWalletsInfoStep } from "./wallets-info-step";

export const OnboardingPageHeader = () => {
  return (
    <SharedOnboardingPageHeader
      rightAccessory={
        <Tray.Nested
          stepOptions={{ className: "bg-white" }}
          style={{
            width: TRAY_HEADER_CLOSE_BUTTON_SIZE,
            height: TRAY_HEADER_CLOSE_BUTTON_SIZE,
            borderRadius: TRAY_HEADER_CLOSE_BUTTON_SIZE / 2,
            backgroundColor: "#F2F2F2",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Tray.Step>
            <OnboardingWalletsInfoStep />
          </Tray.Step>
          <SymbolView
            name="questionmark"
            type="palette"
            size={TRAY_HEADER_CLOSE_ICON_SIZE}
            tintColor="#787878"
            weight="bold"
          />
        </Tray.Nested>
      }
    />
  );
};
