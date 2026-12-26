import { clampTrayStepIndex } from "./tray-step-index";
import type {
  TrayHostStateValue,
  TrayPagesRegistration,
  TrayRegistration,
  TrayStackEntry,
} from "./types";

export type TrayNavigationSnapshot = {
  registration: TrayRegistration | undefined;
  activeTrayId: string | null;
  stackEntry: TrayStackEntry | undefined;
  parentPageControls: TrayPagesRegistration | null;
  total: number;
  isActive: boolean;
  index: number;
  activeStep: TrayRegistration["steps"][number] | undefined;
  pageControls: TrayPagesRegistration | null;
};

// one stable view per consumer so unrelated runtime writes skip its selector
const areTrayNavigationSnapshotsEquivalent = (
  previous: TrayNavigationSnapshot,
  next: TrayNavigationSnapshot,
) =>
  previous.registration === next.registration &&
  previous.activeTrayId === next.activeTrayId &&
  previous.parentPageControls === next.parentPageControls &&
  previous.total === next.total &&
  previous.isActive === next.isActive &&
  previous.index === next.index &&
  previous.activeStep === next.activeStep &&
  previous.pageControls === next.pageControls;

export const createTrayNavigationSelector = (trayId: string) => {
  let previousState: TrayHostStateValue | null = null;
  let previousSnapshot: TrayNavigationSnapshot | null = null;

  return (state: TrayHostStateValue) => {
    if (state === previousState && previousSnapshot !== null) {
      return previousSnapshot;
    }

    const nextSnapshot = resolveTrayNavigationSnapshot(state, trayId);

    if (
      previousSnapshot !== null &&
      areTrayNavigationSnapshotsEquivalent(previousSnapshot, nextSnapshot)
    ) {
      previousState = state;
      return previousSnapshot;
    }

    previousState = state;
    previousSnapshot = nextSnapshot;
    return nextSnapshot;
  };
};

// action-only consumers read state at press time so a stable callback never captures stale step state
export const resolveTrayNavigationSnapshot = (
  state: TrayHostStateValue,
  trayId: string,
): TrayNavigationSnapshot => {
  const registration = state.registry[trayId];
  const activeTrayId = state.activeTrayId;
  const stackEntry = state.stack.find((entry) => entry.trayId === trayId);
  const parentTrayId = stackEntry?.parentTrayId;
  let parentPageControls: TrayPagesRegistration | null = null;

  if (parentTrayId) {
    const parentEntry = state.stack.find(
      (entry) => entry.trayId === parentTrayId,
    );
    const parentRegistration = state.registry[parentTrayId];
    const parentStep = parentRegistration?.steps[parentEntry?.index ?? 0];
    const pages = parentRegistration?.pages;

    if (parentStep && pages?.stepKey === parentStep.key && !pages.hasFooter) {
      parentPageControls = pages;
    }
  }

  const total = registration?.steps.length ?? 0;
  const isActive = activeTrayId === trayId;
  const index = stackEntry ? clampTrayStepIndex(stackEntry.index, total) : 0;
  const activeStep = registration?.steps[index];
  const pageControls =
    activeStep &&
    registration?.pages?.stepKey === activeStep.key &&
    !registration.pages.hasFooter
      ? registration.pages
      : null;

  return {
    registration,
    activeTrayId,
    stackEntry,
    parentPageControls,
    total,
    isActive,
    index,
    activeStep,
    pageControls,
  };
};
