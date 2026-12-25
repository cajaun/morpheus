export const EXPAND_FROM_TRIGGER_TRANSITION = {
  open: "expandFromTrigger",
  close: "collapseToTrigger",
  origin: "fullScreenFooter",
} as const;

export const sharedStepOptions = {
  className: "bg-white",
  footerStyle: { backgroundColor: "#FFFFFF" },
} as const;
