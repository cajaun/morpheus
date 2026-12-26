import { StyleSheet } from "react-native";
import {
  BORDER_RADIUS,
  TRAY_FOOTER_PADDING_BOTTOM,
  TRAY_FOOTER_PADDING_TOP,
  TRAY_VERTICAL_PADDING,
} from "../constants/sheet";

export const styles = StyleSheet.create({
  body: {
    // a footer background follows the sheet's bottom corners
    borderBottomLeftRadius: BORDER_RADIUS,
    borderBottomRightRadius: BORDER_RADIUS,
    borderCurve: "continuous",
    paddingTop: TRAY_FOOTER_PADDING_TOP,
    paddingBottom: TRAY_FOOTER_PADDING_BOTTOM,
  },
  bodyPinned: {
    paddingHorizontal: TRAY_VERTICAL_PADDING,
  },
  // the content layer spans the sheet and the frame style centers the footer
  bodyInContent: {
    paddingHorizontal: 0,
  },
  contentSlot: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "100%",
  },
  exitingSlot: {
    position: "absolute",
    left: 0,
    right: 0,
  },
  // the fill hangs up from the sheet's bottom edge
  backing: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 0,
    overflow: "visible",
  },
  backingFill: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
});
