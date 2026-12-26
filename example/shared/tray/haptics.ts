import * as Haptics from "expo-haptics";
import { getPreferences } from "@/shared/preferences/store";

export const tick = () => {
  if (getPreferences().haptics) {
    void Haptics.selectionAsync();
  }
};

export const buzzError = () => {
  if (getPreferences().haptics) {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }
};
