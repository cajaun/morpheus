import {
  useTrayKeyboard,
  useTrayNavigation,
  useTrayNavigationState,
} from "react-native-morpheus";
import { Action } from "./actions";

// a fullscreen step's button, it walks the pages and then goes on to the next step
export const PagesAction = ({
  labels,
  inputPages = [],
  onLeave,
}: {
  // one for each page
  labels: readonly string[];
  // the pages with a field
  inputPages?: readonly number[];
  // called on the way from the last page to the next step
  onLeave?: () => void;
}) => {
  const pageIndex = useTrayNavigationState((state) => state.pageIndex ?? 0);
  const { next } = useTrayNavigation();
  const { dismiss } = useTrayKeyboard();
  const isLast = pageIndex === labels.length - 1;
  // the next page has nothing to type in
  const leavesTyping =
    inputPages.includes(pageIndex) && !inputPages.includes(pageIndex + 1);

  return (
    <Action
      label={labels[pageIndex] ?? labels[0]!}
      onPress={() => {
        // the next step decides for itself what the keyboard does
        if (isLast) {
          onLeave?.();
        } else if (leavesTyping) {
          dismiss();
        }

        next();
      }}
    />
  );
};
