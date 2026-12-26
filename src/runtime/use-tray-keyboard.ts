import {
  useTrayHostActions,
  useTrayScope,
} from "./tray-store-context";

export const useTrayKeyboard = () => {
  const trayId = useTrayScope();
  const { anticipateKeyboard, dismissKeyboardForTray } = useTrayHostActions();

  if (!trayId) {
    throw new Error("Must be used within Tray.Root scope");
  }

  return {
    anticipate: anticipateKeyboard,
    dismiss: () => dismissKeyboardForTray(trayId),
  };
};
