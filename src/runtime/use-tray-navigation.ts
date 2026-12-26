import { useCallback, useMemo } from "react";
import { markTrayStepRequested } from "../telemetry/tray-step-timing";
import { clampTrayStepIndex } from "./tray-step-index";
import { useTrayRuntimeStore, useTrayScope } from "./tray-store-context";
import { resolveTrayNavigationSnapshot } from "./tray-navigation-snapshot";

// commands subscribe to nothing and read the runtime at press time
export const useTrayNavigation = () => {
  const trayId = useTrayScope();
  const store = useTrayRuntimeStore();
  const {
    openTray,
    closeActiveTray,
    requestCloseActiveTray,
    nextStep,
    previousStep,
    goToStep,
  } = store.actions;

  if (!trayId) {
    throw new Error("Must be used within Tray.Root scope");
  }

  const open = useCallback(() => openTray(trayId), [openTray, trayId]);
  const close = useCallback(() => {
    const snapshot = resolveTrayNavigationSnapshot(store.getState(), trayId);

    if (snapshot.isActive) {
      closeActiveTray();
    }
  }, [closeActiveTray, store, trayId]);
  const closeAndNextParentPage = useCallback(() => {
    const snapshot = resolveTrayNavigationSnapshot(store.getState(), trayId);

    if (snapshot.isActive) {
      closeActiveTray();
      snapshot.parentPageControls?.nextPage();
    }
  }, [closeActiveTray, store, trayId]);
  const requestClose = useCallback(() => {
    const snapshot = resolveTrayNavigationSnapshot(store.getState(), trayId);

    if (!snapshot.isActive) {
      return;
    }

    if (
      snapshot.activeStep?.options?.fullScreen &&
      snapshot.activeStep.options.fullScreenCloseBehavior === "returnToShell" &&
      snapshot.index > 0
    ) {
      markTrayStepRequested(trayId);
    }

    requestCloseActiveTray();
  }, [requestCloseActiveTray, store, trayId]);
  const next = useCallback(() => {
    const snapshot = resolveTrayNavigationSnapshot(store.getState(), trayId);

    if (!snapshot.isActive) {
      return;
    }

    if (snapshot.pageControls?.canGoNext) {
      snapshot.pageControls.nextPage();
      return;
    }

    const nextIndex = clampTrayStepIndex(snapshot.index + 1, snapshot.total);
    const nextStepDefinition = snapshot.registration?.steps[nextIndex];

    if (nextIndex !== snapshot.index && nextStepDefinition) {
      markTrayStepRequested(trayId);
    }

    nextStep();
  }, [nextStep, store, trayId]);
  const back = useCallback(() => {
    const snapshot = resolveTrayNavigationSnapshot(store.getState(), trayId);

    if (!snapshot.isActive) {
      return;
    }

    if (snapshot.pageControls?.canGoBack) {
      snapshot.pageControls.backPage();
      return;
    }

    const previousIndex = clampTrayStepIndex(
      snapshot.index - 1,
      snapshot.total,
    );
    const previousStepDefinition = snapshot.registration?.steps[previousIndex];

    if (previousIndex !== snapshot.index && previousStepDefinition) {
      markTrayStepRequested(trayId);
    }

    previousStep();
  }, [previousStep, store, trayId]);

  // leaves any pages of the current step behind
  const goTo = useCallback(
    (stepKey: string) => {
      const { isActive, activeStep, registration } =
        resolveTrayNavigationSnapshot(store.getState(), trayId);
      const isAnotherStep =
        activeStep?.key !== stepKey &&
        registration?.steps.some(({ key }) => key === stepKey);

      if (isActive && isAnotherStep) {
        markTrayStepRequested(trayId);
        goToStep(stepKey);
      }
    },
    [goToStep, store, trayId],
  );

  return useMemo(
    () => ({
      trayId,
      open,
      close,
      closeAndNextParentPage,
      requestClose,
      next,
      back,
      goTo,
    }),
    [back, close, closeAndNextParentPage, goTo, next, open, requestClose, trayId],
  );
};

// @deprecated use tray navigation is actions only and replaces this hook
export const useTrayNavigationActions = useTrayNavigation;
