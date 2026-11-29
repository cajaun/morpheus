import type { TrayTransitionOptions } from "../../runtime/types";
import type { TraySheetFrame } from "../types/tray";
import type { TrayOriginFrame } from "./origin-frame";

// animated style contracts shared by the frame, drag and visibility hooks
type AnimatedValue<T> = {
  value: T;
};

export type TrayAnimatedStyleParams = {
  translateY: AnimatedValue<number>;
  contentHeight: AnimatedValue<number>;
  contentHeightSnapshot?: number;
  hasFooter: AnimatedValue<boolean>;
  surfaceOpacity: AnimatedValue<number>;
  footerHeight: AnimatedValue<number>;
  frameFullScreen: boolean;
  fullScreen: boolean;
  preparedSheetFrame?: TraySheetFrame;
  transitionGeneration?: number;
  transitionSourceKey?: string;
  transitionTargetKey?: string;
  visible: boolean;
  layoutEnabled: boolean;
  originProgress: AnimatedValue<number>;
  originTargetContentHeight: AnimatedValue<number>;
  // the measured trigger, absent where nothing measures one
  originFrame?: AnimatedValue<TrayOriginFrame>;
  morphProgress: AnimatedValue<number>;
  transitionStartedGeneration?: AnimatedValue<number>;
  transitionLayoutStartedGeneration?: AnimatedValue<number>;
  transitionCompletedGeneration?: AnimatedValue<number>;
  fullScreenBoundaryTransition: boolean;
  fullScreenBoundarySourceFullScreen?: boolean;
  fullScreenBoundaryTargetFullScreen?: boolean;
  transition?: TrayTransitionOptions;
};

export type TrayAnimationState = {
  bottom: number;
  fullScreen: boolean;
  contentHeightSnapshot?: number;
  morphProgress: AnimatedValue<number>;
  originProgress: AnimatedValue<number>;
  originTargetContentHeight: AnimatedValue<number>;
  originFrame?: AnimatedValue<TrayOriginFrame>;
  preparedSheetFrame?: TraySheetFrame;
  transitionGeneration?: number;
  transitionSourceKey?: string;
  transitionTargetKey?: string;
  shouldUseOriginTransition: boolean;
};
