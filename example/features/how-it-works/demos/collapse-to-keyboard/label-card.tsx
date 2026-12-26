import { Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { Tray } from "react-native-morpheus";
import { FinishAction } from "@/shared/tray/actions";
import { Pill, Pills } from "@/shared/tray/pill";
import { StepHeader } from "@/shared/tray/step-header";
import { Copy } from "@/shared/tray/text";
import { Flag } from "@/features/how-it-works/parcel/flag";
import { PlaceLine } from "@/features/how-it-works/parcel/place-line";
import { useTrayStepOptions, useTrayTheme } from "@/shared/tray/theme";
import { trayDemoText } from "@/shared/theme/tokens";

export const PLACES = [
  "Front door",
  "Porch",
  "Reception",
  "Neighbour",
  "Garage",
  "In Justin's hands",
] as const;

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
            Justin Brown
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
                Pick somewhere dry and out of sight. The courier takes a photo
                of it there.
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
