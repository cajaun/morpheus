import { type TrayKeyboardGate } from "../transition-start";

export const followsKeyboard = (
  keyboardGate: TrayKeyboardGate | undefined,
  transitionGeneration: number,
): keyboardGate is TrayKeyboardGate => {
  "worklet";

  return (
    keyboardGate !== undefined &&
    transitionGeneration > 0 &&
    keyboardGate.armedGeneration.value === transitionGeneration
  );
};
