// a tray that gave up height to the keyboard closes at the size it has, it is held where it is before the keyboard is dismissed, so the keyboard leaves without giving the height back
export type TrayKeyboardCloseHold = {
  // whether the keyboard covers part of the tray right now
  holds: () => boolean;
  // holds the tray, then dismisses the keyboard, answers how far above its resting place the tray's top edge is
  hold: () => number;
};

// the hold of each mounted tray, keyed by its root id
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

// a close that finds this true leaves the keyboard to holdTrayOnKeyboard
export const isTrayHeldOnKeyboardClose = (trayId: string | null | undefined) =>
  trayId != null && holds.get(trayId)?.holds() === true;

// null when nothing is held and the keyboard is already on its way out
export const holdTrayOnKeyboard = (
  trayId: string | null | undefined,
): number | null => {
  const hold = trayId == null ? undefined : holds.get(trayId);

  return hold?.holds() ? hold.hold() : null;
};
