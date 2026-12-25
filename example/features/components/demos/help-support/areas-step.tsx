import { View } from "react-native";
import { Tray } from "react-native-morpheus";
import { AreaRow } from "./area-row";
import { AREA_OPTIONS } from "./constants";

export const ChooseAreasStep = ({
  selectedAreas,
  onToggleArea,
}: {
  selectedAreas: string[];
  onToggleArea: (areaKey: string) => void;
}) => {
  return (
    <Tray.Body>
      <Tray.Section style={{ gap: 16 }}>
        <View style={{ gap: 4 }}>
          {AREA_OPTIONS.map((area) => (
            <AreaRow
              key={area.key}
              label={area.label}
              icon={area.icon}
              selected={selectedAreas.includes(area.key)}
              onPress={() => onToggleArea(area.key)}
            />
          ))}
        </View>
      </Tray.Section>
    </Tray.Body>
  );
};
