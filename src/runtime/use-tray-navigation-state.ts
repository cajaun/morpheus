import { useMemo, useRef } from "react";
import { useTrayHostSelector, useTrayScope } from "./tray-store-context";
import type { TrayHostStateValue } from "./types";
import {
  type TrayNavigationSnapshot,
  createTrayNavigationSelector,
} from "./tray-navigation-snapshot";

export type TrayNavigationState = {
  trayId: string;
  isActive: boolean;
  index: number;
  total: number;
  canGoNext: boolean;
  canGoBack: boolean;
  pageIndex: number | undefined;
};

const toTrayNavigationState = (
  trayId: string,
  snapshot: TrayNavigationSnapshot,
): TrayNavigationState => {
  const { pageControls, index, total, isActive } = snapshot;

  return {
    trayId,
    isActive,
    index,
    total,
    // page controls win so page navigation keeps the shell step stable
    canGoNext: pageControls ? pageControls.canGoNext : index < total - 1,
    canGoBack: pageControls ? pageControls.canGoBack : index > 0,
    pageIndex: pageControls?.pageIndex,
  };
};

const areTrayNavigationStatesEqual = (
  previous: TrayNavigationState,
  next: TrayNavigationState,
) =>
  previous.trayId === next.trayId &&
  previous.isActive === next.isActive &&
  previous.index === next.index &&
  previous.total === next.total &&
  previous.canGoNext === next.canGoNext &&
  previous.canGoBack === next.canGoBack &&
  previous.pageIndex === next.pageIndex;

const selectWholeNavigationState = (state: TrayNavigationState) => state;

// components that only navigate should use the actions hook instead
export function useTrayNavigationState(): TrayNavigationState;

export function useTrayNavigationState<T>(
  selector: (state: TrayNavigationState) => T,
  isEqual?: (previous: T, next: T) => boolean,
): T;

export function useTrayNavigationState<T>(
  selector?: (state: TrayNavigationState) => T,
  isEqual?: (previous: T, next: T) => boolean,
) {
  const trayId = useTrayScope();

  if (!trayId) {
    throw new Error("Must be used within Tray.Root scope");
  }

  // keep the latest selector without changing the store selector identity
  const selectorRef = useRef(selector);
  const isEqualRef = useRef(isEqual);
  selectorRef.current = selector;
  isEqualRef.current = isEqual;

  const storeSelector = useMemo(() => {
    const selectNavigation = createTrayNavigationSelector(trayId);
    let previousSnapshot: TrayNavigationSnapshot | null = null;
    let previousState: TrayNavigationState | null = null;
    let hasOutput = false;
    let previousOutput: unknown;

    return (state: TrayHostStateValue) => {
      const snapshot = selectNavigation(state);

      if (snapshot !== previousSnapshot || previousState === null) {
        const nextState = toTrayNavigationState(trayId, snapshot);

        previousState =
          previousState !== null &&
          areTrayNavigationStatesEqual(previousState, nextState)
            ? previousState
            : nextState;
        previousSnapshot = snapshot;
      }

      const select = (selectorRef.current ?? selectWholeNavigationState) as (
        value: TrayNavigationState,
      ) => unknown;
      const output = select(previousState);
      const equal = (isEqualRef.current ?? Object.is) as (
        a: unknown,
        b: unknown,
      ) => boolean;

      if (hasOutput && equal(previousOutput, output)) {
        return previousOutput;
      }

      hasOutput = true;
      previousOutput = output;
      return output;
    };
  }, [trayId]);

  return useTrayHostSelector(storeSelector) as T | TrayNavigationState;
}
