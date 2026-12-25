import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Animated as RNAnimated } from "react-native";
import { useKeyboardAnimation } from "react-native-keyboard-controller";

type AnimatedNumber = RNAnimated.Value | RNAnimated.AnimatedInterpolation<number>;

type TrayKeyboardMotion = {
  height: AnimatedNumber;
  progress: AnimatedNumber;
  // keeps both values where a fully raised keyboard has them, whatever it does next
  hold: (keyboardHeight: number, onHeld: () => void) => void;
  release: () => void;
};

const TrayKeyboardMotionContext = createContext<TrayKeyboardMotion | null>(
  null,
);

// one sheet's view of the keyboard, everything in the sheet moves on these values so all of it can be held at once
export const TrayKeyboardMotionProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { height, progress } = useKeyboardAnimation();
  const [held] = useState(() => new RNAnimated.Value(0));
  const [heldHeight] = useState(() => new RNAnimated.Value(0));
  const hold = useCallback(
    (keyboardHeight: number, onHeld: () => void) => {
      // the held values equal the live ones, so switching over moves nothing
      heldHeight.setValue(-keyboardHeight);
      // the end callback comes after native applied it, a keyboard dismissed any earlier could move the sheet first
      RNAnimated.timing(held, {
        toValue: 1,
        duration: 0,
        isInteraction: false,
        useNativeDriver: true,
      }).start(onHeld);
    },
    [held, heldHeight],
  );
  const release = useCallback(() => held.setValue(0), [held]);
  const motion = useMemo<TrayKeyboardMotion>(() => {
    const live = RNAnimated.subtract(1, held);

    return {
      height: RNAnimated.add(
        RNAnimated.multiply(height, live),
        RNAnimated.multiply(heldHeight, held),
      ),
      progress: RNAnimated.add(RNAnimated.multiply(progress, live), held),
      hold,
      release,
    };
  }, [height, held, heldHeight, hold, progress, release]);

  return (
    <TrayKeyboardMotionContext.Provider value={motion}>
      {children}
    </TrayKeyboardMotionContext.Provider>
  );
};

const NOTHING_TO_HOLD = {
  hold: (_keyboardHeight: number, onHeld: () => void) => onHeld(),
  release: () => {},
};

// the sheet's own values, or the keyboard's outside a sheet
export const useTrayKeyboardMotion = (): TrayKeyboardMotion => {
  const keyboard = useKeyboardAnimation();
  const motion = useContext(TrayKeyboardMotionContext);

  return motion ?? { ...NOTHING_TO_HOLD, ...keyboard };
};
