import { useContext } from "react";
import { useAnimatedStyle } from "react-native-reanimated";
import type { TrayTransitionStart } from "../../transition-start";
import { TrayDragOffsetContext, type TrayKeyboardBoundary } from "../contexts";
import { resolveShellInset } from "./boundary-values";

// the shell gives up its margin on the way to fullscreen so the cut is as wide as it is
export const useTrayKeyboardClipStyles = (
  clips: boolean,
  { fromFullScreen, toFullScreen }: TrayKeyboardBoundary,
  boundaryClock: TrayTransitionStart | undefined,
) => {
  // the clip follows the sheet's bottom edge through a drag or an opening or a close
  const dragOffset = useContext(TrayDragOffsetContext);
  const clipDragStyle = useAnimatedStyle(() => {
    const inset = resolveShellInset(
      boundaryClock,
      fromFullScreen,
      toFullScreen,
    );

    return {
      left: inset,
      right: inset,
      bottom: inset,
      transform: [{ translateY: clips && dragOffset ? dragOffset.value : 0 }],
    };
  }, [boundaryClock, clips, dragOffset, fromFullScreen, toFullScreen]);
  const contentDragStyle = useAnimatedStyle(() => {
    // back to the screen's frame
    const inset = -resolveShellInset(
      boundaryClock,
      fromFullScreen,
      toFullScreen,
    );

    return {
      left: inset,
      right: inset,
      bottom: inset,
      transform: [{ translateY: clips && dragOffset ? -dragOffset.value : 0 }],
    };
  }, [boundaryClock, clips, dragOffset, fromFullScreen, toFullScreen]);

  return { clipDragStyle, contentDragStyle };
};
