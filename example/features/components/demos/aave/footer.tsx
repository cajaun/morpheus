import {
  Tray,
  useTrayNavigation,
  useTrayNavigationState,
} from "react-native-morpheus";
import { CleaveButton } from "@/shared/ui/cleave-button/cleave-button";

export const AaveFooter = () => {
  const { next, close, back } = useTrayNavigation();
  const { index, total } = useTrayNavigationState();

  return (
    <Tray.Footer style={{ width: "100%", alignItems: "center" }}>
      <CleaveButton
        step={index}
        totalSteps={total}
        onFinish={close}
        primaryAction={{ backgroundColor: "#9896FF", onPress: next }}
        secondaryAction={{ onPress: back }}
      />
    </Tray.Footer>
  );
};
