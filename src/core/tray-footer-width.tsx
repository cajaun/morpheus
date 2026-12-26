import React, { createContext, useContext, useMemo } from "react";
import type { SharedValue } from "react-native-reanimated";
import {
  HORIZONTAL_MARGIN,
  SCREEN_WIDTH,
  TRAY_SHEET_BODY_HORIZONTAL_PADDING,
} from "./constants";

// the footer row at rest spans the sheet's content grid
export const TRAY_FOOTER_ROW_WIDTH =
  SCREEN_WIDTH - HORIZONTAL_MARGIN * 2 - TRAY_SHEET_BODY_HORIZONTAL_PADDING * 2;

export type TrayFooterWidth = {
  // moves between the trigger's width and the rest width as a tray expands and collapses
  width: SharedValue<number>;
  // for content laid out once at its final size
  restWidth: number;
};

const TrayFooterWidthContext = createContext<TrayFooterWidth | null>(null);

// the same value the library lays the footer out at
export const TrayFooterWidthProvider = ({
  children,
  value,
}: {
  children: React.ReactNode;
  value: SharedValue<number>;
}) => {
  const footerWidth = useMemo(
    () => ({ width: value, restWidth: TRAY_FOOTER_ROW_WIDTH }),
    [value],
  );

  return (
    <TrayFooterWidthContext.Provider value={footerWidth}>
      {children}
    </TrayFooterWidthContext.Provider>
  );
};

// null outside a tray footer
export const useTrayFooterWidth = () => useContext(TrayFooterWidthContext);
