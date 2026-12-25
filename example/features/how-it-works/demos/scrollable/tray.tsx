import { useState } from "react";
import { Tray } from "react-native-morpheus";
import {
  LIST_CONTENT_STYLE,
  LIST_STYLE,
  ListRow,
} from "@/features/how-it-works/kit/list";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { COUNTRIES } from "@/features/how-it-works/parcel/countries";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { useTrayStepOptions } from "@/features/how-it-works/theme";
import { ExampleTrigger } from "@/shared/demo/example-trigger";

// no height anywhere, the tray stops at its limit and the list scrolls from there
export const ScrollableTray = () => {
  const [country, setCountry] = useState<string>("Canada");

  return (
    <Tray.Root stepOptions={useTrayStepOptions()}>
      <Tray.Trigger haptics="feedback">
        <ExampleTrigger />
      </Tray.Trigger>

      <Tray.Step key="country">
        <StepHeader title="Where's It Going?" />
        <Tray.Body>
          <Tray.Section
            scrollable
            style={LIST_STYLE}
            contentContainerStyle={LIST_CONTENT_STYLE}
          >
            {COUNTRIES.map(({ code, name }) => (
              <ListRow
                key={name}
                title={name}
                lead={<Flag code={code} />}
                selected={name === country}
                onPress={() => setCountry(name)}
              />
            ))}
          </Tray.Section>
        </Tray.Body>
      </Tray.Step>
    </Tray.Root>
  );
};
