import { useCallback, useRef } from "react";
import { useProfiledTrayEffect, useProfiledTrayLayoutEffect } from "../../telemetry/tray-layout-effect-profiler";
import { Platform } from "react-native";
import {
  KeyboardController,
  KeyboardEvents,
  useKeyboardState,
} from "react-native-keyboard-controller";
import {
  markTrayStepKeyboardWillShow,
} from "../../telemetry/tray-step-timing";
import { isTrayHeldOnKeyboardClose } from "../keyboard-close-hold";
import { isTrayInstrumentationEnabled } from "../../telemetry/config";
import { log } from "../logger";

export const useTrayKeyboard = () => {
  const keyboardPreloadedRef = useRef(false);

  const preloadKeyboard = useCallback(() => {
    if (Platform.OS !== "ios" || keyboardPreloadedRef.current) {
      return;
    }

    keyboardPreloadedRef.current = true;
    KeyboardController.preload();
  }, []);

  // pay the native keyboard startup cost while the provider mounts, KeyboardController guards repeat preloads
  useProfiledTrayEffect("core/input/use-tray-keyboard#1", () => {
    preloadKeyboard();
  }, [preloadKeyboard]);

  const anticipateKeyboard = useCallback(() => {
    preloadKeyboard();
  }, [preloadKeyboard]);

  const dismissKeyboard = useCallback(() => {
    return KeyboardController.dismiss();
  }, []);

  const isKeyboardVisible = useCallback(
    () => KeyboardController.isVisible(),
    [],
  );

  return {
    anticipateKeyboard,
    dismissKeyboard,
    isKeyboardVisible,
  };
};

type SheetKeyboardParams = {
  rootTrayId?: string;
  visible: boolean;
  keyboardAware: boolean;
  targetKeyboardAware: boolean;
  // the current step is fullscreen and keyboard aware, its footer follows the keyboard and its shell does not
  fullScreenKeyboardAware?: boolean;
  // false while a nested tray covers this one
  interactive?: boolean;
  // the fullscreen boundary dismisses the keyboard when it starts moving, see useBoundaryClockStart
  boundaryDismissesKeyboard?: boolean;
  sheetStepTransition: boolean;
  // the step puts the keyboard away even if it may bring one up later
  stepLeavesKeyboard?: boolean;
  transitionGeneration?: number;
};

// the sticky host stays enabled through the native dismissal handoff
export const useSheetTrayKeyboard = ({
  rootTrayId,
  visible,
  keyboardAware,
  targetKeyboardAware,
  fullScreenKeyboardAware = false,
  interactive = true,
  boundaryDismissesKeyboard = false,
  sheetStepTransition,
  stepLeavesKeyboard = false,
  transitionGeneration,
}: SheetKeyboardParams) => {
  const keyboardVisible = useKeyboardState((state) => state.isVisible);
  const keyboardOwnershipRef = useRef(false);
  const lastTransitionGenerationRef = useRef<number | undefined>(
    transitionGeneration,
  );
  const dismissIssuedRef = useRef(false);
  const keyboardLeaseRef = useRef(false);
  const fullScreenOwnershipRef = useRef(false);
  const fullScreenLeaseRef = useRef(false);
  const keyboardIntentRef = useRef({
    rootTrayId,
    targetOwnsKeyboard: false,
    sheetStepTransition: false,
  });
  // either source carries the target's keyboard intent, so a provisional contract cannot drop it
  const targetOwnsKeyboard = keyboardAware || targetKeyboardAware;
  // keyboard visibility bounds the lease, so hiding the keyboard needs no extra render to disable the sticky host
  const stickyEnabled =
    targetOwnsKeyboard || (keyboardLeaseRef.current && keyboardVisible);
  // the lease keeps the footer on the keyboard until it is gone after its step is left or covered, a sheet step that takes the keyboard over carries the footer itself
  const fullScreenFooterFollows =
    !targetOwnsKeyboard &&
    ((fullScreenKeyboardAware && interactive) ||
      (fullScreenLeaseRef.current && keyboardVisible));

  // the last step seen with the keyboard down, one that comes back up in it is that step's own
  const loweredGenerationRef = useRef<number | undefined>(undefined);

  if (!keyboardVisible) {
    loweredGenerationRef.current = transitionGeneration;
  }

  keyboardIntentRef.current = {
    rootTrayId,
    targetOwnsKeyboard,
    sheetStepTransition,
  };

  useProfiledTrayEffect("core/input/use-tray-keyboard#2", () => {
    if (!isTrayInstrumentationEnabled()) {
      return;
    }

    const subscription = KeyboardEvents.addListener("keyboardWillShow", () => {
      const intent = keyboardIntentRef.current;

      if (intent.sheetStepTransition && intent.targetOwnsKeyboard) {
        markTrayStepKeyboardWillShow(intent.rootTrayId);
      }
    });

    return () => subscription.remove();
  }, []);

  useProfiledTrayEffect("core/input/use-tray-keyboard#3", () => {
    log("SHEET KEYBOARD STATE", {
      visible,
      keyboardAware,
      targetKeyboardAware,
      sheetStepTransition,
      keyboardVisible,
      keyboardOwnership: keyboardOwnershipRef.current,
      keyboardLease: keyboardLeaseRef.current,
      stickyEnabled,
    });
  }, [
    keyboardAware,
    sheetStepTransition,
    keyboardVisible,
    stickyEnabled,
    targetKeyboardAware,
    visible,
  ]);

  useProfiledTrayLayoutEffect("useTrayKeyboard.updateOwnership", () => {
    if (lastTransitionGenerationRef.current !== transitionGeneration) {
      lastTransitionGenerationRef.current = transitionGeneration;
      dismissIssuedRef.current = false;
    }

    const wasKeyboardOwned = keyboardOwnershipRef.current;
    const leavingKeyboardStep = wasKeyboardOwned && !targetOwnsKeyboard;
    const closingTray = wasKeyboardOwned && !visible;

    keyboardOwnershipRef.current = visible && targetOwnsKeyboard;

    const wasFullScreenOwned = fullScreenOwnershipRef.current;
    // a boundary back to the sheet dismisses on its own start, any other way out of the step dismisses here
    const leavingFullScreenKeyboardStep =
      wasFullScreenOwned &&
      (!visible ||
        (!fullScreenKeyboardAware &&
          !targetOwnsKeyboard &&
          !boundaryDismissesKeyboard));

    fullScreenOwnershipRef.current = visible && fullScreenKeyboardAware;

    // a covered tray never takes the lease from its nested tray's keyboard
    if (fullScreenKeyboardAware && interactive && keyboardVisible) {
      fullScreenLeaseRef.current = true;
    } else if (!keyboardVisible) {
      fullScreenLeaseRef.current = false;
    }

    // target intent enables motion at once, the lease waits for confirmed native visibility
    if (targetOwnsKeyboard && keyboardVisible) {
      keyboardLeaseRef.current = true;
    } else if (!keyboardVisible) {
      keyboardLeaseRef.current = false;
    }

    // sheet step changes never dismiss here, the focused input owns keyboard-to-keyboard handoffs and the keyboard gate dismisses for steps that leave the keyboard
    const shouldDismiss =
      closingTray ||
      leavingFullScreenKeyboardStep ||
      (leavingKeyboardStep &&
        !sheetStepTransition &&
        !boundaryDismissesKeyboard &&
        // a fullscreen step that types takes the keyboard over as it is
        !fullScreenKeyboardAware);

    if (closingTray && isTrayHeldOnKeyboardClose(rootTrayId)) {
      // the close holds the tray first and dismisses then
      dismissIssuedRef.current = true;
    }

    if (shouldDismiss && !dismissIssuedRef.current) {
      dismissIssuedRef.current = true;
      void KeyboardController.dismiss({
        keepFocus: false,
        animated: true,
      });
    }
  }, [
    boundaryDismissesKeyboard,
    fullScreenKeyboardAware,
    interactive,
    keyboardAware,
    keyboardLeaseRef,
    rootTrayId,
    sheetStepTransition,
    keyboardVisible,
    targetKeyboardAware,
    targetOwnsKeyboard,
    transitionGeneration,
    visible,
  ]);

  return {
    stickyEnabled,
    // the keyboard is on its way out with the step that owned it
    leavingKeyboard:
      stickyEnabled &&
      (!targetOwnsKeyboard ||
        (stepLeavesKeyboard &&
          loweredGenerationRef.current !== transitionGeneration)),
    fullScreenFooterFollows,
  };
};
