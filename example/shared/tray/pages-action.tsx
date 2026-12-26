import { useState } from "react";
import {
  useTrayKeyboard,
  useTrayNavigation,
  useTrayNavigationState,
} from "react-native-morpheus";
import { Action } from "./actions";

export const PagesAction = ({
  labels,
  inputPages = [],
  onAdvance,
  onLeave,
}: {
  labels: readonly string[];
  inputPages?: readonly number[];
  onAdvance?: () => void;
  onLeave?: () => void;
}) => {
  const livePageIndex = useTrayNavigationState((state) => state.pageIndex);
  const [pageIndex, setPageIndex] = useState(livePageIndex ?? 0);

  if (livePageIndex !== undefined && livePageIndex !== pageIndex) {
    setPageIndex(livePageIndex);
  }

  const { next } = useTrayNavigation();
  const { dismiss } = useTrayKeyboard();
  const isLast = pageIndex === labels.length - 1;
  const leavesTyping =
    inputPages.includes(pageIndex) && !inputPages.includes(pageIndex + 1);

  return (
    <Action
      label={labels[pageIndex] ?? labels[0]!}
      onPress={() => {
        if (isLast) {
          onLeave?.();
        } else {
          onAdvance?.();

          if (leavesTyping) {
            dismiss();
          }
        }

        next();
      }}
    />
  );
};
