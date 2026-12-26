import { useLayoutTransitionComplete } from "./use-layout-transition-complete";
import { useLayoutTransitionStartCallbacks } from "./use-layout-transition-start-callbacks";
import type { TransitionCallbackParams } from "./transition-callback-params";

export const useTrayTransitionCallbacks = (
  params: TransitionCallbackParams,
) => {
  const { handleLayoutTransitionConfigured, handleLayoutTransitionStart } =
    useLayoutTransitionStartCallbacks(params);
  const handleLayoutTransitionComplete = useLayoutTransitionComplete(params);

  return {
    handleLayoutTransitionConfigured,
    handleLayoutTransitionStart,
    handleLayoutTransitionComplete,
  };
};
