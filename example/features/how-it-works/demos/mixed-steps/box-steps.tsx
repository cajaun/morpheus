import { Tray, useTrayNavigation } from "react-native-morpheus";
import { countryOf, inDays } from "@/features/how-it-works/parcel/countries";
import { FlagBadge, FlagNote } from "@/features/how-it-works/parcel/flag";
import { Action } from "@/shared/tray/actions";
import { Group, Row } from "@/shared/tray/group";
import { tick } from "@/shared/tray/haptics";
import { HeaderAction } from "@/shared/tray/step-header";
import { Copy, Heading } from "@/shared/tray/text";
import { OutlinedTile, TileRow } from "@/shared/tray/tile";
import { type Box, BOXES, type Destination, RECIPIENTS } from "./choices";

export const SizesAction = () => {
  const { goTo } = useTrayNavigation();

  return (
    <HeaderAction icon="info" label="Box sizes" onPress={() => goTo("sizes")} />
  );
};

export const BackToBoxAction = () => {
  const { goTo } = useTrayNavigation();

  return <Action label="Got It" onPress={() => goTo("box")} />;
};

export const BoxBody = ({
  destination,
  box,
  onSelect,
}: {
  destination: Destination;
  box: Box;
  onSelect: (box: Box) => void;
}) => {
  const { days, price } = countryOf(destination);

  return (
    <Tray.Body>
      <Tray.Section>
        <TileRow>
          {BOXES.map((item) => (
            <OutlinedTile
              key={item.title}
              icon="shippingbox.fill"
              iconSize={item.iconSize}
              label={item.label}
              selected={item === box}
              onPress={() => {
                tick();
                onSelect(item);
              }}
            />
          ))}
        </TileRow>
        <Group>
          <Row label="Holds" value={`Up to ${box.weight}`} />
          <Row label="Price" value={`$${price + box.extra}`} strong />
        </Group>
        <FlagNote code={destination}>
          We get it to {RECIPIENTS[destination].place.city} in {inDays(days)}.
        </FlagNote>
      </Tray.Section>
    </Tray.Body>
  );
};

export const SizesBody = ({ destination }: { destination: Destination }) => (
  <Tray.Body>
    <Tray.Section>
      <FlagBadge code={destination} icon="ruler.fill" />
      <Heading>Measure before you pack</Heading>
      <Copy>Leave two fingers of space on each side for padding.</Copy>
      <Group>
        {BOXES.map(({ label, sides }) => (
          <Row key={label} label={label} value={sides} />
        ))}
      </Group>
    </Tray.Section>
  </Tray.Body>
);
