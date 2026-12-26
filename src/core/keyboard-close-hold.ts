// a tray is held before the keyboard leaves so it closes at the size the keyboard gave it
export type TrayKeyboardCloseHold = {
  // whether the keyboard covers part of the tray right now
  holds: () => boolean;
  // returns how far above its resting place the tray's top edge is
  hold: () => number;
};

// keyed by root tray id
const holds = new Map<string, TrayKeyboardCloseHold>();

export const registerTrayKeyboardCloseHold = (
  trayId: string,
  hold: TrayKeyboardCloseHold,
) => {
  holds.set(trayId, hold);

  return () => {
    if (holds.get(trayId) === hold) {
      holds.delete(trayId);
    }
  };
};

// a close that finds this true leaves the dismissal to the hold
export const isTrayHeldOnKeyboardClose = (trayId: string | null | undefined) =>
  trayId != null && holds.get(trayId)?.holds() === true;

// null when nothing is held and the keyboard is already on its way out
export const holdTrayOnKeyboard = (
  trayId: string | null | undefined,
): number | null => {
  const hold = trayId == null ? undefined : holds.get(trayId);

  return hold?.holds() ? hold.hold() : null;
};
