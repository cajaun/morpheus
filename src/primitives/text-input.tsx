import React, {
  forwardRef,
  useCallback,
  useContext,
  useImperativeHandle,
  useRef,
} from "react";
import { useProfiledTrayEffect, useProfiledTrayLayoutEffect } from "../telemetry/tray-layout-effect-profiler";
import { TextInput, TextInputProps } from "react-native";
import {
  useTrayHostActions,
  useTrayScope,
} from "../runtime/tray-context";
import {
  markTrayStepKeyboardFocus,
  markTrayStepKeyboardFocusRequested,
} from "../telemetry/tray-step-timing";
import { TrayKeyboardGateContext } from "../core/visual-view/contexts";
import { useTrayStepOptions } from "../runtime/tray-store-context";
import { useTrayTransitionStart } from "../core/transition-start";

// the ref a TrayTextInput forwards, the underlying TextInput
export type TrayTextInputRef = React.ComponentRef<typeof TextInput>;

// named so published types skip React Native's internal TextInput instance type
type TrayTextInputComponent = React.ForwardRefExoticComponent<
  TextInputProps & React.RefAttributes<TrayTextInputRef>
>;

// a TextInput whose focus takes part in the tray keyboard policy
export const TrayTextInput: TrayTextInputComponent = forwardRef<
  TrayTextInputRef,
  TextInputProps
>(
  ({ autoFocus = false, ...props }, forwardedRef) => {
    const ref = useRef<TrayTextInputRef>(null);
    const trayId = useTrayScope();
    const { anticipateKeyboard, registerFocusable } = useTrayHostActions();
    const keyboardGate = useContext(TrayKeyboardGateContext);
    // a step that declares its keyboard type sets the default, a field's own keyboardType still wins
    const stepKeyboardType = useTrayStepOptions()?.keyboardType;
    const transitionStart = useTrayTransitionStart();
    const transitionGenerationRef = useRef(0);
    transitionGenerationRef.current = transitionStart?.generation ?? 0;

    // forward the native input ref and keep tray focus registration local
    useImperativeHandle(forwardedRef, () => ref.current as TrayTextInputRef);

    useProfiledTrayEffect("primitives/text-input#1", () => {
      if (!trayId) {
        return;
      }

      // registration lets tray close logic blur the active field before dismissal
      return registerFocusable(trayId, ref);
    }, [registerFocusable, trayId]);

    useProfiledTrayLayoutEffect("TrayTextInput.focusOnLayout", () => {
      if (!autoFocus) {
        return;
      }

      // the step's layout waits for this keyboard, a step whose field never focuses moves at once
      if (keyboardGate?.focusRequestedGeneration && transitionGenerationRef.current > 0) {
        keyboardGate.focusRequestedGeneration.value =
          transitionGenerationRef.current;
      }

      anticipateKeyboard();
      markTrayStepKeyboardFocusRequested(trayId);

      // manual autofocus lets keyboard anticipation run before focus
      const focus = () => ref.current?.focus();

      if (
        !keyboardGate?.focusWhenMoving?.(transitionGenerationRef.current, focus)
      ) {
        focus();
      }
    }, [anticipateKeyboard, autoFocus, keyboardGate, trayId]);

    const handleFocus = useCallback<NonNullable<TextInputProps["onFocus"]>>(
      (event) => {
        // manual focus follows the same pre-keyboard path as autofocus
        anticipateKeyboard();
        markTrayStepKeyboardFocus(trayId);
        props.onFocus?.(event);
      },
      [anticipateKeyboard, props, trayId],
    );

    return (
      <TextInput
        ref={ref}
        // native autofocus would bypass tray keyboard anticipation
        autoFocus={false}
        {...props}
        keyboardType={props.keyboardType ?? stepKeyboardType}
        onFocus={handleFocus}
      />
    );
  },
);

TrayTextInput.displayName = "TrayTextInput";
