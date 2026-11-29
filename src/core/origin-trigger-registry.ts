import type { TrayOriginFrame } from "./animation/origin-frame";

type MeasureInWindow = (
  callback: (x: number, y: number, width: number, height: number) => void,
) => void;

// the host node of each tray's trigger, keyed by the tray it opens
const triggers = new Map<string, () => unknown>();

// the trigger a tray expands from and collapses to, the last pressed or mounted one wins, the returned function forgets it if it is still the current one
export const setTrayOriginTrigger = (
  trayId: string,
  getNode: () => unknown,
) => {
  triggers.set(trayId, getNode);

  return () => {
    if (triggers.get(trayId) === getNode) {
      triggers.delete(trayId);
    }
  };
};

// the trigger's frame in window coordinates, Fabric's measureInWindow answers synchronously from the committed tree, null when there is no trigger, it is unmounted or has no size
export const measureTrayOriginTrigger = (
  trayId: string | undefined,
): TrayOriginFrame | null => {
  if (trayId === undefined) {
    return null;
  }

  const node = triggers.get(trayId)?.() as
    | { measureInWindow?: MeasureInWindow }
    | null
    | undefined;
  let frame: TrayOriginFrame | null = null;

  if (typeof node?.measureInWindow !== "function") {
    return null;
  }

  node.measureInWindow((x, y, width, height) => {
    if (
      Number.isFinite(x) &&
      Number.isFinite(y) &&
      width > 0 &&
      height > 0
    ) {
      frame = { x, y, width, height };
    }
  });

  return frame;
};
