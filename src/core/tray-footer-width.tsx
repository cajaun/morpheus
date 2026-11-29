import React, { createContext, useContext, useMemo } from "react";
import type { SharedValue } from "react-native-reanimated";
import {
  HORIZONTAL_MARGIN,
  SCREEN_WIDTH,
  TRAY_SHEET_BODY_HORIZONTAL_PADDING,
} from "./constants";

// the footer row at rest spans the sheet's content grid, in a sheet and in fullscreen
export const TRAY_FOOTER_ROW_WIDTH =
  SCREEN_WIDTH - HORIZONTAL_MARGIN * 2 - TRAY_SHEET_BODY_HORIZONTAL_PADDING * 2;

export type TrayFooterWidth = {
  // the row's width now, it moves from the trigger's width to restWidth while a tray expands from its trigger and back while it collapses
  width: SharedValue<number>;
  // the row's width once the tray is open, for content laid out once at its final size
  restWidth: number;
};

const TrayFooterWidthContext = createContext<TrayFooterWidth | null>(null);

// the footer row's width, the same value the library lays the footer content out at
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

// the footer row's width for content inside Tray.Footer, null outside a tray footer
export const useTrayFooterWidth = () => useContext(TrayFooterWidthContext);
