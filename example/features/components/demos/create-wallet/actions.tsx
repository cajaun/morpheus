import { View } from "react-native";
import {
  Tray,
  useTrayKeyboard,
  useTrayNavigation,
  useTrayNavigationState,
  useTrayPages,
} from "react-native-morpheus";
import { PrimaryButton } from "@/features/components/kit/primary-button";
import { FULL_SCREEN_STEP_INDEX, INPUT_PAGE_INDEX } from "./options";

// Continue moves through the pages, then on to the next step
const useContinue = (leavesInput: boolean) => {
  const { next } = useTrayNavigation();
  const { dismiss } = useTrayKeyboard();

  return () => {
    // the next page has no field, so the keyboard leaves as the page does
    if (leavesInput) {
      dismiss();
    }

    next();
  };
};

// the tray's one footer, on every sheet step and fullscreen page
const FlowFooter = () => {
  const { index, total, pageIndex } = useTrayNavigationState();
  const { close } = useTrayNavigation();
  const handleContinue = useContinue(
    index === FULL_SCREEN_STEP_INDEX && pageIndex === INPUT_PAGE_INDEX,
  );
  const isLastStep = index >= total - 1;

  return (
    <Tray.Footer>
      <PrimaryButton
        label={isLastStep ? "Done" : "Continue"}
        onPress={isLastStep ? close : handleContinue}
      />
    </Tray.Footer>
  );
};

// a sheet step's own button, for the tray without a footer
export const StepButton = ({ last = false }: { last?: boolean }) => {
  const { close, next } = useTrayNavigation();

  return (
    <View style={{ paddingBottom: 28 }}>
      <PrimaryButton
        label={last ? "Done" : "Continue"}
        onPress={last ? close : next}
      />
    </View>
  );
};

// the fullscreen pages' own button, for the tray without a footer
export const PagesButton = () => {
  const { pageIndex } = useTrayPages();
  const handleContinue = useContinue(pageIndex === INPUT_PAGE_INDEX);

  return (
    <View style={{ paddingHorizontal: 28, paddingBottom: 36 }}>
      <PrimaryButton label="Continue" onPress={handleContinue} />
    </View>
  );
};

// a stable element so the footer keeps its identity across renders
export const FLOW_FOOTER = <FlowFooter />;
