import { useRef } from "react";
import { useHeaderHeight as useNavigationHeaderHeight } from "expo-router/react-navigation";

export function useHeaderHeight() {
  const headerHeight = useNavigationHeaderHeight();
  const fixedHeight = useRef(headerHeight);

  return fixedHeight.current;
}
