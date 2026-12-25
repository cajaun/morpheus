import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { trayDemoColors, trayDemoText } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

export const ContinueButtonLabel = () => (
  <Text className="text-white font-bold" style={trayDemoText.Button}>
    Continue
  </Text>
);

export const OnboardingContinueTrayContent = () => {
  const { close } = useTrayNavigation();

  return (
    <Tray.Body style={{ paddingHorizontal: 0 }}>
      <View
        style={{
          alignItems: "flex-start",
          flexDirection: "row",
          justifyContent: "space-between",
          paddingHorizontal: 28,
          paddingTop: 24,
        }}
      >
        <View
          style={{
            alignItems: "flex-start",
            height: 68,
            justifyContent: "center",
            width: 68,
          }}
        >
          <SymbolView
            name="checkmark.icloud"
            size={64}
            tintColor={trayDemoColors.mutedText}
            weight="thin"
          />
        </View>

        <View style={{ alignItems: "flex-end" }}>
          <PressableScale
            onPress={close}
            style={{
              alignItems: "center",
              backgroundColor: trayDemoColors.fieldBackground,
              borderRadius: 999,
              height: 36,
              justifyContent: "center",
              width: 36,
            }}
          >
            <SymbolView
              name="xmark"
              size={18}
              weight="bold"
              tintColor={trayDemoColors.mutedText}
            />
          </PressableScale>
        </View>
      </View>

      <Tray.Section
        style={{
          gap: 12,
          paddingHorizontal: 28,
        }}
      >
        <Text
          className="font-semibold"
          style={{
            color: trayDemoColors.headingText,
            fontSize: 28,
            letterSpacing: 0.1,
            lineHeight: 31,
          }}
        >
          Your setup is saved
        </Text>

        <View style={{ gap: 12 }}>
          <Text
            className="font-medium"
            style={{
              color: trayDemoColors.mutedText,
              fontSize: 20,
              letterSpacing: 0.1,
              lineHeight: 28,
            }}
          >
            Your wallet choices stay together as you move through onboarding.
            Nothing is submitted yet, so you can still make changes.
          </Text>

          <Text
            className="font-medium"
            style={{
              color: trayDemoColors.mutedText,
              fontSize: 20,
              letterSpacing: 0.1,
              lineHeight: 28,
            }}
          >
            You can return to this flow at any time to review your choices
            before you finish. When everything looks right, continue to the next
            step.
          </Text>
        </View>
      </Tray.Section>
    </Tray.Body>
  );
};

const OnboardingContinueTrayFooter = () => {
  const { closeAndNextParentPage } = useTrayNavigation();

  return (
    <Tray.Footer style={{ width: "100%" }}>
      <View style={{ width: "100%" }}>
        <PressableScale
          onPress={closeAndNextParentPage}
          style={{
            alignItems: "center",
            backgroundColor: trayDemoColors.primaryAction,
            borderRadius: 50,
            height: 50,
            justifyContent: "center",
            width: "100%",
          }}
        >
          <Text className="text-white font-bold" style={trayDemoText.Button}>
            Continue
          </Text>
        </PressableScale>
      </View>
    </Tray.Footer>
  );
};

export const ONBOARDING_FOOTER_STYLE = {
  backgroundColor: trayDemoColors.white,
};

export const ONBOARDING_CONTINUE_TRAY_FOOTER = <OnboardingContinueTrayFooter />;
