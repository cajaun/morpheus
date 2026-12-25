import { Text } from "react-native";
import { Tray, useTrayNavigation } from "react-native-morpheus";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { trayDemoText } from "@/shared/theme/tokens";
import { PURPLE } from "./colors";
import { AddStablecoinsHeader } from "./header";
import { AddStablecoinsStep } from "./stablecoins-step";

const AddStablecoinsFooter = () => {
  const { close } = useTrayNavigation();

  return (
    <Tray.Footer style={{ backgroundColor: "#FFFFFF" }}>
      <Tray.PrimaryButton onPress={close} style={{ backgroundColor: PURPLE }}>
        <Text className="font-bold text-white" style={trayDemoText.Button}>
          I Understand, Continue
        </Text>
      </Tray.PrimaryButton>
    </Tray.Footer>
  );
};

export const AddStablecoinsTray = () => (
  <Tray.Root
    stepOptions={{
      className: "bg-white",
      footerStyle: { backgroundColor: "#FFFFFF" },
    }}
    footer={<AddStablecoinsFooter />}
  >
    <Tray.Trigger haptics="feedback">
      <ExampleTrigger />
    </Tray.Trigger>

    <Tray.Step>
      <AddStablecoinsHeader />
      <AddStablecoinsStep />
    </Tray.Step>
  </Tray.Root>
);
