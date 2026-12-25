import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { PrimaryButton } from "@/features/components/kit/primary-button";
import { trayDemoColors } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";

const ONBOARDING_INFO_ICON = "rgba(255,255,255,0.24)";

export const OnboardingWalletsInfoStep = () => {
  const { close } = useTrayNavigation();

  return (
    <Tray.Body style={{ paddingHorizontal: 0 }}>
      <Tray.Section style={{ gap: 20, paddingTop: 0 }}>
        <View
          style={{
            backgroundColor: trayDemoColors.white,
            borderRadius: 34,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              backgroundColor: trayDemoColors.primaryAction,
              justifyContent: "flex-end",
              minHeight: 200,
              paddingBottom: 24,
              paddingHorizontal: 28,
              paddingTop: 28,
            }}
          >
            <View style={{ position: "absolute", left: 24, top: 18 }}>
              <SymbolView
                name="text.document.fill"
                tintColor={ONBOARDING_INFO_ICON}
                size={120}
              />
            </View>

            <PressableScale
              onPress={close}
              style={{
                alignItems: "center",
                backgroundColor: "rgba(255,255,255,0.22)",
                borderRadius: 17,
                height: 34,
                justifyContent: "center",
                position: "absolute",
                right: 20,
                top: 20,
                width: 34,
              }}
            >
              <SymbolView
                name="xmark"
                type="palette"
                size={17}
                tintColor={trayDemoColors.white}
                weight="bold"
              />
            </PressableScale>

            <View style={{ gap: 2 }}>
              <Text
                className="font-semibold text-white"
                style={{
                  fontSize: 28,
                  letterSpacing: 0.3,
                  lineHeight: 34,
                }}
              >
                Onboarding guide
              </Text>
              <Text
                className="font-medium"
                style={{
                  color: trayDemoColors.white,
                  fontSize: 18,
                  letterSpacing: 0.2,
                  lineHeight: 24,
                }}
              >
                A quick look at this flow
              </Text>
            </View>
          </View>

          <View style={{ paddingHorizontal: 28, paddingTop: 24 }}>
            <Text
              className="font-medium"
              style={{
                color: trayDemoColors.mutedText,
                fontSize: 21,
                letterSpacing: 0.2,
                lineHeight: 28,
              }}
            >
              Your onboarding flow keeps your choices together as you move
              between steps. This makes it easier to review each decision, keep
              track of where you are, and return to an earlier page without
              losing your place. It can also help you take your time, compare
              the details, and finish your setup when everything looks right. At
              each step, you can pause, go back, or continue when you are ready.
            </Text>
          </View>
        </View>

        <View style={{ paddingHorizontal: 24, width: "100%" }}>
          <PrimaryButton
            backgroundColor={trayDemoColors.primaryAction}
            label="Got It"
            onPress={close}
          />
        </View>
      </Tray.Section>
    </Tray.Body>
  );
};
