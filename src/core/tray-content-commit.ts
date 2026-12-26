import React from "react";
import type { SharedValue } from "react-native-reanimated";

// the sheet records the commit for the boundary clock and can measure in the same one
export const TrayContentCommitContext = React.createContext<
  ((generation?: number) => void) | null
>(null);

// the fullscreen-to-sheet clock waits on this generation
export type TrayContentCommitTarget = {
  committedGeneration: SharedValue<number>;
  // used when a commit cannot name its own generation
  shellGenerationRef: { current: number };
  // the shell decides on a stand-in layout participant for a commit at the same height
  commitWithoutResizeRef?: { current: ((generation: number) => void) | null };
};

export const TrayContentCommitTargetContext =
  React.createContext<TrayContentCommitTarget | null>(null);
