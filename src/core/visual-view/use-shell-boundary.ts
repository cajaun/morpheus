import { useMemo, useRef } from "react";
import type { SharedValue } from "react-native-reanimated";
import {
  isSheetFrameForTransition,
  resolveTransitionEndpointKey,
} from "../controller/tray-sheet-frame";
import {
  doesKeyboardCarryBoundary,
  doesKeyboardStayAcrossBoundary,
  doesShellMoveNativelyAcrossBoundary,
} from "../input/keyboard-transition";
import type { TrayKeyboardGate } from "../transition-start";
import {
  NO_KEYBOARD_BOUNDARY,
  NO_KEYBOARD_BOUNDARY_FULL_SCREEN,
} from "./contexts";
import type { TrayVisualShellProps } from "./props";

type ShellBoundaryParams = Pick<
  TrayVisualShellProps,
  "transition" | "transitionContract"
> & {
  preparedSheetFrame: TrayVisualShellProps["state"]["preparedSheetFrame"];
  presentationFullScreen: boolean;
  footerHeight: SharedValue<number>;
  hasFooter: SharedValue<boolean>;
  keyboardGate: TrayKeyboardGate | null;
};

// the sheet frames and keyboard policy one fullscreen boundary moves between
export const useShellBoundary = ({
  transition,
  transitionContract,
  preparedSheetFrame,
  presentationFullScreen,
  footerHeight,
  hasFooter,
  keyboardGate,
}: ShellBoundaryParams) => {
  const isFullScreenBoundaryTransition =
    transitionContract?.fullScreenChanged ?? false;
  const hasValidBoundarySheetFrame = isSheetFrameForTransition(
    preparedSheetFrame,
    transitionContract?.generation,
    undefined,
    resolveTransitionEndpointKey(transitionContract?.to),
  );
  const boundaryGeometryReady =
    !isFullScreenBoundaryTransition ||
    transitionContract?.to?.mode === "fullScreen" ||
    hasValidBoundarySheetFrame;
  // a boundary into a sheet holds its frame until it lands
  const framedBoundaryRef = useRef(0);
  const boundaryGeneration = isFullScreenBoundaryTransition
    ? (transitionContract?.generation ?? 0)
    : 0;
  const framesBoundary = boundaryGeneration > 0 && hasValidBoundarySheetFrame;

  if (framesBoundary) {
    framedBoundaryRef.current = boundaryGeneration;
  }

  const boundaryMoving =
    boundaryGeneration > 0 &&
    (framesBoundary || framedBoundaryRef.current !== boundaryGeneration);
  const keyboardCarriesBoundary = doesKeyboardCarryBoundary(transitionContract);
  const keyboardStays = doesKeyboardStayAcrossBoundary(transitionContract);
  const boundarySheetHeight = framesBoundary
    ? (preparedSheetFrame?.totalHeight ?? null)
    : null;
  const boundaryFromFullScreen =
    transitionContract?.from?.mode === "fullScreen";
  const boundaryToFullScreen = transitionContract?.to?.mode === "fullScreen";
  const keyboardBoundary = useMemo(
    () =>
      boundaryGeneration > 0
        ? {
            carries: keyboardCarriesBoundary,
            stays: keyboardStays,
            moving: boundaryMoving,
            sheetHeight: boundarySheetHeight,
            fromFullScreen: boundaryFromFullScreen,
            toFullScreen: boundaryToFullScreen,
          }
        : presentationFullScreen
          ? NO_KEYBOARD_BOUNDARY_FULL_SCREEN
          : NO_KEYBOARD_BOUNDARY,
    [
      boundaryGeneration,
      boundaryMoving,
      boundaryFromFullScreen,
      boundarySheetHeight,
      boundaryToFullScreen,
      keyboardCarriesBoundary,
      keyboardStays,
      presentationFullScreen,
    ],
  );
  // the sheet at either end of a boundary that rides the keyboard
  const nativeBoundarySheetHeight =
    doesShellMoveNativelyAcrossBoundary(transitionContract) &&
    isSheetFrameForTransition(
      preparedSheetFrame,
      transitionContract?.generation,
      resolveTransitionEndpointKey(transitionContract?.from),
      resolveTransitionEndpointKey(transitionContract?.to),
    )
      ? preparedSheetFrame?.totalHeight
      : undefined;
  const keyboardCarrySheetHeight = keyboardCarriesBoundary
    ? nativeBoundarySheetHeight
    : undefined;
  // a tray that grows out of its trigger has frames of its own
  const keyboardHold =
    transition?.open === "expandFromTrigger" ||
    transition?.origin === "fullScreenFooter"
      ? undefined
      : keyboardGate?.hold;
  const keyboardHoldContentHeight =
    keyboardHold !== undefined && nativeBoundarySheetHeight !== undefined
      ? preparedSheetFrame?.contentHeight
      : undefined;
  const keyboardHoldSheet = useMemo(
    () =>
      keyboardHoldContentHeight === undefined
        ? undefined
        : {
            contentHeight: keyboardHoldContentHeight,
            footerHeight,
            hasFooter,
          },
    [footerHeight, hasFooter, keyboardHoldContentHeight],
  );

  return {
    boundaryGeometryReady,
    keyboardBoundary,
    keyboardStays,
    keyboardCarrySheetHeight,
    keyboardHold,
    keyboardHoldSheet,
  };
};
