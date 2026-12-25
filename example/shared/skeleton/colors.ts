import { useDemoTheme } from "@/shared/theme/demo-theme";

export const useSkeletonColors = () => {
  const { actionSurface, skeleton } = useDemoTheme();

  return { ...skeleton, accent: actionSurface };
};
