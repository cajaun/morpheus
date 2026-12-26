import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { FinishAction } from "@/features/how-it-works/kit/actions";
import { Pill, Pills } from "@/features/how-it-works/kit/pill";
import { StepHeader } from "@/features/how-it-works/kit/step-header";
import { Copy } from "@/features/how-it-works/kit/text";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import {
  useTrayStepOptions,
  useTrayTheme,
} from "@/features/how-it-works/theme";
import { trayDemoText } from "@/shared/theme/tokens";

export const PLACES = [
  "Front door",
  "Porch",
  "Reception",
  "Neighbour",
  "Garage",
  "Only to Jordan",
] as const;

// the label the way the courier will read it, its last line opens a tray to change the place
export const LabelCard = ({
  place,
  onSelect,
}: {
  place: string;
  onSelect: (place: string) => void;
}) => {
  const theme = useTrayTheme();

  return (
    <View
      style={{
        backgroundColor: theme.surface,
        borderRadius: 28,
        gap: 18,
        padding: 24,
      }}
    >
      <View style={{ alignItems: "center", flexDirection: "row", gap: 14 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            className="font-bold"
            style={[trayDemoText.Title1, { color: theme.text }]}
          >
            Jordan Lee
          </Text>
          <Text
            className="font-medium"
            style={[trayDemoText.Body, { color: theme.muted }]}
          >
            48 Palmerston Avenue{"\n"}Toronto, Canada
          </Text>
        </View>
        <Flag code="ca" size={60} />
      </View>
      <View style={{ backgroundColor: theme.line, height: 1 }} />
      <Tray.Nested
        accessibilityLabel={`Leave it at: ${place}`}
        accessibilityRole="button"
        hitSlop={18}
        stepOptions={useTrayStepOptions()}
        style={{ alignItems: "center", flexDirection: "row", gap: 10 }}
      >
        <Tray.Step key="places">
          <StepHeader title="Leave It At" />
          <Tray.Body>
            <Tray.Section>
              <PlaceLine
                code="ca"
                title="48 Palmerston Avenue"
                detail="Toronto, Canada"
              />
              <Copy>
                Somewhere dry and out of sight works best. The courier takes a
                photo of it either way.
              </Copy>
              <Pills>
                {PLACES.map((item) => (
                  <Pill
                    key={item}
                    label={item}
                    selected={item === place}
                    onPress={() => onSelect(item)}
                  />
                ))}
              </Pills>
            </Tray.Section>
          </Tray.Body>
          <Tray.Footer>
            <FinishAction label="Done" />
          </Tray.Footer>
        </Tray.Step>
        <SymbolView
          name="mappin.and.ellipse"
          tintColor={theme.text}
          size={20}
          weight="medium"
        />
        <Text
          className="font-semibold"
          style={[trayDemoText.Title3, { color: theme.text, flex: 1 }]}
        >
          {place}
        </Text>
        <SymbolView
          name="chevron.up.chevron.down"
          tintColor={theme.muted}
          size={14}
          weight="bold"
        />
      </Tray.Nested>
    </View>
  );
};
