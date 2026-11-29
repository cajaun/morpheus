import React, { useCallback, useEffect, useRef } from "react";
import { Pressable, PressableProps, View } from "react-native";
import * as Haptics from "expo-haptics";
import {
  useTrayHostActions,
  useTrayScope,
} from "../runtime/tray-context";
import { markTrayTriggerPressed } from "../telemetry/tray-open-timing";
import { setTrayOriginTrigger } from "../core/origin-trigger-registry";

const IMPACT_HAPTICS = {
  "impact-light": Haptics.ImpactFeedbackStyle.Light,
  "impact-medium": Haptics.ImpactFeedbackStyle.Medium,
  "impact-heavy": Haptics.ImpactFeedbackStyle.Heavy,
  "impact-soft": Haptics.ImpactFeedbackStyle.Soft,
  "impact-rigid": Haptics.ImpactFeedbackStyle.Rigid,
} as const;

const NOTIFICATION_HAPTICS = {
  "notification-success": Haptics.NotificationFeedbackType.Success,
  "notification-warning": Haptics.NotificationFeedbackType.Warning,
  "notification-error": Haptics.NotificationFeedbackType.Error,
} as const;

// the trigger starts haptics, telemetry and open state
type TrayTriggerImpactHaptics = keyof typeof IMPACT_HAPTICS;
type TrayTriggerNotificationHaptics = keyof typeof NOTIFICATION_HAPTICS;

export type TrayTriggerHaptics =
  | false
  | "feedback"
  | "selection"
  | TrayTriggerImpactHaptics
  | TrayTriggerNotificationHaptics
  | {
      type: "selection";
    }
  | {
      type: "impact";
      style?: Haptics.ImpactFeedbackStyle;
    }
  | {
      type: "notification";
      style?: Haptics.NotificationFeedbackType;
    };

export type TrayTriggerProps = PressableProps & {
  children: React.ReactNode;
  haptics?: TrayTriggerHaptics;
};

// public haptic options to native feedback calls
const fireTriggerHaptics = (haptics: TrayTriggerHaptics) => {
  // object syntax exposes the native enum without imposing it on every caller
  if (typeof haptics === "object") {
    switch (haptics.type) {
      case "selection":
        void Haptics.selectionAsync();
        return;
      case "impact":
        void Haptics.impactAsync(
          haptics.style ?? Haptics.ImpactFeedbackStyle.Light,
        );
        return;
      case "notification":
        void Haptics.notificationAsync(
          haptics.style ?? Haptics.NotificationFeedbackType.Success,
        );
        return;
    }
  }

  // string presets cover common feedback without enum imports
  if (typeof haptics === "string") {
    if (haptics in IMPACT_HAPTICS) {
      void Haptics.impactAsync(
        IMPACT_HAPTICS[haptics as TrayTriggerImpactHaptics],
      );
      return;
    }

    if (haptics in NOTIFICATION_HAPTICS) {
      void Haptics.notificationAsync(
        NOTIFICATION_HAPTICS[haptics as TrayTriggerNotificationHaptics],
      );
      return;
    }
  }

  switch (haptics) {
    case false:
      // false gives a silent trigger
      return;
    case "selection":
      void Haptics.selectionAsync();
      return;
    case "feedback":
    default:
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
};

// open the scoped tray from a press with optional feedback
export const TrayTrigger: React.FC<TrayTriggerProps> = ({
  children,
  onPress,
  haptics = "feedback",
  ...rest
}) => {
  const trayId = useTrayScope();
  const { openTray } = useTrayHostActions();
  // a tray that expands from its trigger measures this view when it opens and closes
  const nodeRef = useRef<View>(null);
  const getNode = useCallback(() => nodeRef.current, []);

  useEffect(
    () => (trayId ? setTrayOriginTrigger(trayId, getNode) : undefined),
    [getNode, trayId],
  );

  if (!trayId) {
    // a trigger needs a scope so the runtime knows which tray to open
    throw new Error("Tray.Trigger must be used within Tray.Root");
  }

  return (
    <Pressable
      {...rest}
      ref={nodeRef}
      onPress={(event) => {
        // telemetry and feedback belong to the press edge, not the open state
        markTrayTriggerPressed(trayId);
        fireTriggerHaptics(haptics);
        // the pressed trigger is the one the tray grows out of
        setTrayOriginTrigger(trayId, getNode);
        onPress?.(event);
        openTray(trayId);
      }}
    >
      {children}
    </Pressable>
  );
};

TrayTrigger.displayName = "TrayTrigger";
