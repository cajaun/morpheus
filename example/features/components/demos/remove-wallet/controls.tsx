import { View } from "react-native";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import {
  Tray,
  useTrayFooterWidth,
  useTrayNavigation,
  useTrayOriginProgress,
} from "react-native-morpheus";
import {
  Extrapolation,
  interpolate,
  useDerivedValue,
} from "react-native-reanimated";
import { CleaveButton } from "@/shared/ui/cleave-button/cleave-button";
import { PressableScale } from "@/shared/ui/pressable-scale";
import {
  FOOTER_SPLIT_START,
  SECONDARY_ACTION,
  TRIGGER_WIDTH,
  WARNING_RED,
} from "./constants";

export const WarningFooter = () => {
  const { close } = useTrayNavigation();
  const originProgress = useTrayOriginProgress();
  // the library's footer row width, it starts on the trigger's width and opens to the sheet grid on the origin clock
  const footerWidth = useTrayFooterWidth();

  const splitProgress = useDerivedValue(() =>
    interpolate(
      originProgress?.value ?? 1,
      [FOOTER_SPLIT_START, 1],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  );

  return (
    <Tray.Footer style={{ width: "100%" }}>
      <CleaveButton
        split
        // the footer splits as the tray opens out of its trigger
        splitProgress={splitProgress}
        width={footerWidth?.restWidth}
        widthValue={footerWidth?.width}
        primaryAction={{
          backgroundColor: WARNING_RED,
          onPress: close,
        }}
        secondaryAction={{
          backgroundColor: SECONDARY_ACTION,
          onPress: close,
        }}
      />
    </Tray.Footer>
  );
};

export const WarningTrigger = () => (
  <Tray.Trigger haptics="feedback">
    {/* the trigger is the same button whole, the trigger owns the haptics */}
    <CleaveButton
      split={false}
      splitProgress={0}
      width={TRIGGER_WIDTH}
      haptics={false}
      primaryAction={{
        backgroundColor: WARNING_RED,
      }}
    />
  </Tray.Trigger>
);

export const RemoveWalletControls = () => {
  const router = useRouter();

  return (
    <View
      style={{
        flexDirection: "row",
        height: 36,
        justifyContent: "space-between",
        paddingHorizontal: 26,
      }}
    >
      <PressableScale
        // the page has no navigation header, its own close leaves the demo
        onPress={() => router.back()}
        style={{
          alignItems: "center",
          height: 36,
          justifyContent: "center",
          width: 36,
        }}
      >
        <SymbolView
          name="xmark"
          tintColor="#96979D"
          size={24}
          weight="regular"
        />
      </PressableScale>

      <PressableScale
        style={{
          alignItems: "center",
          height: 36,
          justifyContent: "center",
          width: 36,
        }}
      >
        <SymbolView
          name="questionmark.circle"
          tintColor="#96979D"
          size={26}
          weight="regular"
        />
      </PressableScale>
    </View>
  );
};
