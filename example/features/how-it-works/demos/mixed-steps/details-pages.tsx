import { Tray } from "react-native-morpheus";
import { countryOf } from "@/features/how-it-works/parcel/countries";
import { KINGSTON } from "@/features/how-it-works/parcel/places";
import { Route } from "@/features/how-it-works/parcel/route";
import { PageField } from "@/shared/tray/fields";
import { Group, Row } from "@/shared/tray/group";
import { ScreenTitle } from "@/shared/tray/text";
import { type Box, type Destination, RECIPIENTS } from "./choices";

export const REVIEW_PAGE = 1;

export const DetailsPages = ({
  destination,
  box,
  name,
  message,
  onMessage,
  firstPage,
}: {
  destination: Destination;
  box: Box;
  name: string;
  message: string;
  onMessage: (message: string) => void;
  firstPage: number;
}) => {
  const { place } = RECIPIENTS[destination];
  const [firstName] = name.split(" ");

  return (
    <Tray.Pages initialPage={firstPage}>
      <Tray.Page className="flex-1">
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <ScreenTitle title="Add a message">
              We print it on a card and put it at the top of the box.
            </ScreenTitle>
            <PageField
              autoCapitalize="sentences"
              autoFocus
              multiline
              onChangeText={onMessage}
              placeholder={`Congratulations, ${firstName}!`}
              value={message}
            />
          </Tray.Section>
        </Tray.Body>
      </Tray.Page>

      <Tray.Page className="flex-1">
        <Tray.Body style={{ flex: 1 }}>
          <Tray.Section>
            <ScreenTitle title="Check your parcel">
              You can change it until we collect it.
            </ScreenTitle>
            <Route from={KINGSTON} to={place} />
            <Group>
              <Row label="To" value={name} />
              <Row label="Size" value={box.title} />
              <Row label="Message" value={message.trim() ? "Added" : "None"} />
              <Row
                label="Total"
                value={`$${countryOf(destination).price + box.extra}`}
                strong
              />
            </Group>
          </Tray.Section>
        </Tray.Body>
      </Tray.Page>
    </Tray.Pages>
  );
};
