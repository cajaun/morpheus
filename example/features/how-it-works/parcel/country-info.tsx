import { Tray } from "react-native-morpheus";
import { FinishAction } from "@/shared/tray/actions";
import { Group, Row } from "@/shared/tray/group";
import { HeaderIcon, StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import { useTrayStepOptions } from "@/shared/tray/theme";
import { type CountryCode, countryOf, DIAL_CODES, inDays } from "./countries";
import { FlagBadge } from "./flag";

export const CountryInfo = ({ code }: { code: CountryCode }) => {
  const { days, name, price } = countryOf(code);

  return (
    <Tray.Nested
      accessibilityLabel={`About sending to ${name}`}
      accessibilityRole="button"
      stepOptions={useTrayStepOptions()}
    >
      <Tray.Step key="country">
        <StepHeader title="Good to Know" />
        <Tray.Body>
          <Tray.Section>
            <FlagBadge code={code} icon="info" />
            <Heading>Sending to {name}</Heading>
            <Copy>The price is for the first 5 kg, with customs included.</Copy>
            <Group>
              <Row label="Price" value={`From $${price}`} />
              <Row label="At the door" value={`In ${inDays(days)}`} />
              <Row label="Phone numbers" value={DIAL_CODES[code]} />
            </Group>
          </Tray.Section>
        </Tray.Body>
        <Tray.Footer>
          <FinishAction label="Got It" />
        </Tray.Footer>
      </Tray.Step>
      <HeaderIcon icon="info" />
    </Tray.Nested>
  );
};
