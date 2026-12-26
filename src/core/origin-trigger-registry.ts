import type { TrayOriginFrame } from "./animation/origin-frame";

type MeasureInWindow = (
  callback: (x: number, y: number, width: number, height: number) => void,
) => void;

// keyed by the tray each trigger opens
const triggers = new Map<string, () => unknown>();

// the last pressed or mounted trigger wins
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

// fabric answers synchronously from the committed tree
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
