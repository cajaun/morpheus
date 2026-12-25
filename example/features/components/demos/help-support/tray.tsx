import { useState } from "react";
import { Tray } from "react-native-morpheus";
import { StepButton } from "@/features/components/kit/primary-button";
import { ExampleTrigger } from "@/shared/demo/example-trigger";
import { ChooseAreasStep } from "./areas-step";
import { SupportChooserStep } from "./chooser-step";
import { ComposeSupportStep } from "./compose-step";
import { YourDetailsStep } from "./details-step";
import { SupportHeader } from "./header";
import { AttachMediaStep } from "./media-step";
import type { HelpKind } from "./types";

export const HelpSupportTray = () => {
  const [selectedFlow, setSelectedFlow] = useState<HelpKind>("bug");
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const toggleArea = (areaKey: string) => {
    setSelectedAreas((current) =>
      current.includes(areaKey)
        ? current.filter((item) => item !== areaKey)
        : [...current, areaKey],
    );
  };
  const canSubmitMessage =
    subject.trim().length > 0 && details.trim().length > 0;

  return (
    <Tray.Root stepOptions={{ className: "bg-white" }}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>
      <Tray.Step key="help-entry">
        <SupportHeader title="How can we help?" />
        <SupportChooserStep onSelect={setSelectedFlow} />
      </Tray.Step>

      <Tray.Step key="help-areas">
        <SupportHeader title="Choose Areas" />
        <ChooseAreasStep
          selectedAreas={selectedAreas}
          onToggleArea={toggleArea}
        />
        <Tray.Footer exit="withContent">
          <StepButton label="Continue" />
        </Tray.Footer>
      </Tray.Step>

      <Tray.Step
        key={`help-compose-${selectedFlow}`}
        options={{ keyboardAware: true, keyboardType: "default" }}
      >
        <SupportHeader
          title={
            selectedFlow === "feedback"
              ? "Share Feedback"
              : selectedFlow === "other"
                ? "Something Else"
                : "Report a Bug"
          }
        />
        <ComposeSupportStep
          flow={selectedFlow}
          subject={subject}
          details={details}
          onChangeSubject={setSubject}
          onChangeDetails={setDetails}
        />
        <Tray.Footer>
          <StepButton label="Continue" />
        </Tray.Footer>
      </Tray.Step>
      <Tray.Step key={`help-attach-${selectedFlow}`}>
        <SupportHeader title="Attach Media" />
        <AttachMediaStep flow={selectedFlow} />
        <Tray.Footer>
          <StepButton label="Continue" />
        </Tray.Footer>
      </Tray.Step>
      <Tray.Step
        key={`help-details-${selectedFlow}`}
        options={{ keyboardAware: true }}
      >
        <SupportHeader title="Your Details" />
        <YourDetailsStep />
        <Tray.Footer>
          <StepButton label="Continue to Submit" action="close" />
        </Tray.Footer>
      </Tray.Step>
    </Tray.Root>
  );
};
