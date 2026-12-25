import { Tray, useTrayNavigation } from "react-native-morpheus";
import { HELP_OPTIONS } from "./constants";
import { HelpCard } from "./help-card";
import type { HelpKind } from "./types";

export const SupportChooserStep = ({
  onSelect,
}: {
  onSelect: (nextFlow: HelpKind) => void;
}) => {
  const { next } = useTrayNavigation();

  return (
    <Tray.Body>
      <Tray.Section style={{ gap: 12 }}>
        {HELP_OPTIONS.map((option) => (
          <HelpCard
            key={option.key}
            label={option.label}
            description={option.description}
            icon={option.icon}
            iconColor={option.iconColor}
            onPress={() => {
              onSelect(option.key);
              next();
            }}
          />
        ))}
      </Tray.Section>
    </Tray.Body>
  );
};
