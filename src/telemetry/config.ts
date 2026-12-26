// set to true for a profiling run
export const TRAY_INSTRUMENTATION_ENABLED = false;

// diagnostics run in development with the flag on
export const isTrayInstrumentationEnabled = () =>
  __DEV__ && TRAY_INSTRUMENTATION_ENABLED;

// an early height lands before the commit that starts the sheet's layout transition
export const TRAY_SYNC_CONTENT_MEASUREMENT_ENABLED = false;
