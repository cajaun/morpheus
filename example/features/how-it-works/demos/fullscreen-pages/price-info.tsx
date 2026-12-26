import { Tray } from "react-native-morpheus";
import { FinishAction } from "@/features/how-it-works/kit/actions";
import { Group, Row } from "@/features/how-it-works/kit/group";
import {
  HeaderIcon,
  StepHeader,
} from "@/features/how-it-works/kit/step-header";
import { Copy, Heading } from "@/features/how-it-works/kit/text";
import { FlagBadge } from "@/features/how-it-works/parcel/flag";
import { useTrayStepOptions } from "@/features/how-it-works/theme";
import { EXTRA_KILOGRAM, INCLUDED, SPEEDS } from "./pricing";

// a regular tray of its own that opens over the page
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
            How fast it goes and how heavy it is. Customs and delivery to the
            door are already in there.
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
