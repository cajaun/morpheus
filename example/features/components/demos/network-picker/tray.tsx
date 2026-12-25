import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { trayDemoColors } from "@/shared/theme/tokens";
import { ContinueButton } from "./continue-button";
import { NetworkHeader } from "./header";
import { NetworksStep } from "./more-step";
import { NetworkStep } from "./popular-step";

// a network picker, the popular networks first and a searchable list one step in
export const NetworkPickerTray = () => {
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  return (
    <Tray.Root
      stepOptions={{
        className: "bg-white",
        footerStyle: { backgroundColor: trayDemoColors.white },
      }}
    >
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="network">
        <NetworkHeader title="Network" leading="close" />
        <NetworkStep />
      </Tray.Step>

      {/* keyboard aware so the tray lifts above the keyboard once the search field is tapped */}
      <Tray.Step key="networks" options={{ keyboardAware: true }}>
        <NetworkHeader title="Networks" leading="back" />
        <NetworksStep
          query={query}
          onChangeQuery={setQuery}
          selectedKey={selectedKey}
          onSelect={(key) =>
            setSelectedKey((current) => (current === key ? null : key))
          }
        />
        {/* the footer leaves with its step's content, faded in place it stays pinned to the sheet's bottom edge and slides over the taller step as the sheet grows */}
        <Tray.Footer exit="withContent">
          <ContinueButton disabled={selectedKey === null} />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
