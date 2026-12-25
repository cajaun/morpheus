import {
  Tray,
  useTrayNavigation,
  useTrayNavigationState,
} from "react-native-morpheus";
import { trayDemoColors } from "@/shared/theme/tokens";
import { BUTTON_HEIGHT } from "@/shared/ui/cleave-button/metrics";
import { PressableScale } from "@/shared/ui/pressable-scale";
import {
  ContinueButtonLabel,
  ONBOARDING_CONTINUE_TRAY_FOOTER,
  ONBOARDING_FOOTER_STYLE,
  OnboardingContinueTrayContent,
} from "./continue-tray";
import { EXPAND_FROM_TRIGGER_TRANSITION } from "./options";

const OnboardingFooter = () => {
  const { index, total, pageIndex } = useTrayNavigationState();
  const { close, next } = useTrayNavigation();
  const handlePrimaryPress = index >= total - 1 ? close : next;
  const shouldOpenNestedInfo = index === 2 && pageIndex === 1;

  return (
    <Tray.Footer style={{ width: "100%" }}>
      {shouldOpenNestedInfo ? (
        <Tray.Nested
          stepOptions={{
            className: "bg-white",
            footerStyle: ONBOARDING_FOOTER_STYLE,
          }}
          footer={ONBOARDING_CONTINUE_TRAY_FOOTER}
          transition={EXPAND_FROM_TRIGGER_TRANSITION}
          style={{
            alignItems: "center",
            backgroundColor: trayDemoColors.primaryAction,
            borderRadius: 50,
            height: BUTTON_HEIGHT,
            justifyContent: "center",
            width: "100%",
          }}
        >
          <Tray.Step>
            <OnboardingContinueTrayContent />
          </Tray.Step>
          <ContinueButtonLabel />
        </Tray.Nested>
      ) : (
        <PressableScale
          onPress={handlePrimaryPress}
          style={{
            alignItems: "center",
            backgroundColor: trayDemoColors.primaryAction,
            borderRadius: 50,
            height: BUTTON_HEIGHT,
            justifyContent: "center",
            paddingHorizontal: 20,
            width: "100%",
          }}
        >
          <ContinueButtonLabel />
        </PressableScale>
      )}
    </Tray.Footer>
  );
};

// the footer whose Continue opens the nested info tray on the fullscreen step's second page, a stable element so the root footer keeps its identity across renders
export const ONBOARDING_ROOT_FOOTER = <OnboardingFooter />;
