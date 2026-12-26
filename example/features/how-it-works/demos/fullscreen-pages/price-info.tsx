import { Tray } from "react-native-morpheus";
import { FinishAction } from "@/shared/tray/actions";
import { Group, Row } from "@/shared/tray/group";
import { HeaderIcon, StepHeader } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { useTrayStepOptions } from "@/shared/tray/theme";
import { EXTRA_KILOGRAM, INCLUDED, SPEEDS } from "./pricing";

export const PriceInfo = () => (
  <Tray.Nested
    accessibilityLabel="How the price works"
    accessibilityRole="button"
    stepOptions={useTrayStepOptions()}
  >
    <Tray.Step key="price">
      <StepHeader title="Your Price" />
      <Tray.Body>
        <Tray.Section>
          <FlagBadge code="ca" icon="dollarsign" />
          <Heading>Two things set it</Heading>
          <Copy>
            You pay for the speed and the weight. Customs and delivery to the
            door come with it.
          </Copy>
          <Group>
            {SPEEDS.map(({ id, label, price }) => (
              <Row
                key={id}
                label={`${label}, up to ${INCLUDED} kg`}
                value={`$${price}`}
              />
            ))}
            <Row label="Each extra kg" value={`$${EXTRA_KILOGRAM}`} />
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
