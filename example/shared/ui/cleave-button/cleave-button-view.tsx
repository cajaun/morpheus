import { View } from "react-native";
import * as Haptics from "expo-haptics";
import {
  interpolate,
  type SharedValue,
  useDerivedValue,
} from "react-native-reanimated";
import { trayDemoColors } from "@/shared/theme/tokens";
import { PressableScale } from "@/shared/ui/pressable-scale";
import { CleavePill } from "./cleave-pill";
import { BUTTON_HEIGHT, BUTTON_WIDTH, COLLAPSED_RATIO, GAP } from "./metrics";
import type { CleaveButtonProps, ResolvedAction } from "./types";

export const CleaveButtonView = ({
  split,
  progress,
  step = 0,
  totalSteps = 1,
  width: restWidth = BUTTON_WIDTH,
  widthValue,
  primaryAction,
  secondaryAction,
  onFinish,
  haptics = true,
}: CleaveButtonProps & {
  split: boolean;
  progress: SharedValue<number>;
}) => {
  const height = BUTTON_HEIGHT;
  const primary: ResolvedAction = {
    label: "Continue",
    backgroundColor: trayDemoColors.primaryAction,
    textColor: "#FFFFFF",
    className: "font-bold",
    ...primaryAction,
  };
  const secondary: ResolvedAction = {
    label: "Cancel",
    backgroundColor: "#F5F5FA",
    textColor: "#000000",
    className: "font-bold",
    ...secondaryAction,
  };
  const isLastStep = totalSteps > 0 && step >= totalSteps - 1;

  // the row is laid out once at its rest width, a live width moves both edges about the center
  const rowWidth = useDerivedValue(() =>
    widthValue ? widthValue.get() : restWidth,
  );
  const rowLeft = useDerivedValue(() => (restWidth - rowWidth.get()) / 2);
  const rowRight = useDerivedValue(() => (restWidth + rowWidth.get()) / 2);
  const collapsedWidth = useDerivedValue(() =>
    Math.round(rowWidth.get() * COLLAPSED_RATIO),
  );

  // the primary holds the right edge and gives up its left
  const primaryLeft = useDerivedValue(
    () =>
      rowRight.get() -
      interpolate(
        progress.get(),
        [0, 1],
        [rowWidth.get(), collapsedWidth.get()],
      ),
  );
  const secondaryRight = useDerivedValue(
    () => rowRight.get() - collapsedWidth.get() - GAP,
  );

  const handlePrimaryPress = async () => {
    if (haptics) {
      await Haptics.selectionAsync();
    }

    if (isLastStep && onFinish) {
      onFinish();
      return;
    }

    primary.onPress?.();
  };

  const handleSecondaryPress = async () => {
    if (haptics) {
      await Haptics.selectionAsync();
    }

    secondary.onPress?.();
  };

  const restCollapsedWidth = Math.round(restWidth * COLLAPSED_RATIO);

  return (
    <View style={{ width: restWidth, height }}>
      {/* the secondary sits beneath the primary and is uncovered as it shrinks */}
      <View
        pointerEvents={split ? "auto" : "none"}
        style={{
          position: "absolute",
          left: 0,
          height,
          width: restWidth - restCollapsedWidth - GAP,
        }}
      >
        <PressableScale
          onPress={handleSecondaryPress}
          style={{ height, overflow: "visible", width: "100%" }}
        >
          <CleavePill
            action={secondary}
            left={rowLeft}
            right={secondaryRight}
            progress={progress}
            restWidth={restWidth}
            uncovered
          />
        </PressableScale>
      </View>

      <PressableScale
        onPress={handlePrimaryPress}
        style={{
          position: "absolute",
          right: 0,
          height,
          overflow: "visible",
          // the tap area changes once per step to free the secondary half
          width: split ? restCollapsedWidth : restWidth,
        }}
      >
        <CleavePill
          action={primary}
          left={primaryLeft}
          right={rowRight}
          progress={progress}
          restWidth={restWidth}
          anchor="right"
        />
      </PressableScale>
    </View>
  );
};
