export const trayTextInputStyle = {
  fontWeight: "500",
  fontSize: 19,

  color: "#101318",

  margin: 0,
} as const;

// a fullscreen page's one input, title-weight text with room around it instead of a field shell
export const trayPageInputStyle = {
  fontWeight: "600",
  fontSize: 23,
  letterSpacing: 0.2,
  color: "#101318",
  padding: 0,
  marginVertical: 18,
} as const;
