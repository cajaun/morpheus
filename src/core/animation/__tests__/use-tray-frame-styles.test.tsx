import React from "react";
import { describe, expect, it } from "@jest/globals";
import TestRenderer, { act } from "react-test-renderer";
import {
  BORDER_RADIUS,
  EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT,
  EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN,
  HORIZONTAL_MARGIN,
  SCREEN_HEIGHT,
  SCREEN_WIDTH,
  TRAY_FOOTER_PADDING_BOTTOM,
} from "../../constants";
import { resolveFullscreenReturnHeaderPadding } from "../frame-style-math";
import { useTrayFrameStyles } from "../use-tray-frame-styles";

// frame policy read from the returned style objects
jest.mock("react-native-reanimated", () => {
  const Reanimated = jest.requireActual("react-native-reanimated/mock");

  return {
    ...Reanimated,
    interpolate: (
      value: number,
      input: readonly number[],
      output: readonly number[],
    ) => (value >= input[input.length - 1] ? output[output.length - 1] : output[0]),
    useAnimatedStyle: (updater: () => object) => updater(),
  };
});

// the useAnimatedStyle mock returns plain style objects, read as plain records
type FrameStyles = {
  [K in keyof ReturnType<typeof useTrayFrameStyles>]: Record<string, unknown>;
};

// a minimal shared value for frame style probes
const shared = <T,>(value: T) => ({ value });

// the frame policy with controlled geometry inputs
const renderFrameStyles = ({
  contentHeight = 320,
  contentHeightSnapshot = contentHeight,
  originTargetContentHeight = contentHeight,
  footerHeight = 80,
  fullScreen = false,
  fullScreenBoundaryTransition = false,
  fullScreenBoundarySourceFullScreen,
  fullScreenBoundaryTargetFullScreen,
  morphProgress = 1,
  preparedSheetFrameHeight,
  preparedSheetFrameContentHeight,
  preparedSheetFrameGeneration,
  preparedSheetFrameEndpoint = "source",
  originProgress = 1,
  transitionOrigin,
  shouldUseOriginTransition = false,
  transitionGeneration,
  transitionSourceKey = "source",
  transitionTargetKey = "target",
  transitionStartedGeneration,
  transitionLayoutStartedGeneration,
  transitionCompletedGeneration,
  originFrame,
}: {
  originFrame?: { x: number; y: number; width: number; height: number };
  contentHeight?: number;
  contentHeightSnapshot?: number;
  originTargetContentHeight?: number;
  footerHeight?: number;
  fullScreen?: boolean;
  fullScreenBoundaryTransition?: boolean;
  fullScreenBoundarySourceFullScreen?: boolean;
  fullScreenBoundaryTargetFullScreen?: boolean;
  morphProgress?: number;
  preparedSheetFrameHeight?: number;
  preparedSheetFrameContentHeight?: number;
  preparedSheetFrameGeneration?: number;
  preparedSheetFrameEndpoint?: string;
  originProgress?: number;
  transitionOrigin?: "fullScreenFooter";
  shouldUseOriginTransition?: boolean;
  transitionGeneration?: number;
  transitionSourceKey?: string;
  transitionTargetKey?: string;
  transitionStartedGeneration?: number;
  transitionLayoutStartedGeneration?: number;
  transitionCompletedGeneration?: number;
}) => {
  let styles: FrameStyles | null = null;

  const Probe = () => {
    styles = useTrayFrameStyles({
      bottom: 20,
      contentHeight: shared(contentHeight),
      contentHeightSnapshot,
      footerHeight: shared(footerHeight),
      surfaceOpacity: shared(1),
      fullScreen,
      fullScreenBoundaryTransition,
      fullScreenBoundarySourceFullScreen,
      fullScreenBoundaryTargetFullScreen,
      hasFooter: shared(true),
      morphProgress: shared(morphProgress),
      originProgress: shared(originProgress),
      originTargetContentHeight: shared(originTargetContentHeight),
      originFrame: originFrame ? shared(originFrame) : undefined,
      transitionStartedGeneration: shared(transitionStartedGeneration ?? 0),
      transitionLayoutStartedGeneration: shared(
        transitionLayoutStartedGeneration ?? 0,
      ),
      transitionCompletedGeneration: shared(
        transitionCompletedGeneration ?? 0,
      ),
      preparedSheetFrame:
        preparedSheetFrameHeight !== undefined
          ? {
              endpointKey: preparedSheetFrameEndpoint,
              generation:
                preparedSheetFrameGeneration ?? transitionGeneration ?? 1,
              totalHeight: preparedSheetFrameHeight,
              contentHeight:
                preparedSheetFrameContentHeight ??
                preparedSheetFrameHeight - footerHeight,
            }
          : undefined,
      shouldUseOriginTransition,
      transition: shouldUseOriginTransition
        ? transitionOrigin === "fullScreenFooter"
          ? { open: "expandFromTrigger", origin: transitionOrigin }
          : { open: "expandFromTrigger" }
        : undefined,
      transitionGeneration,
      transitionSourceKey,
      transitionTargetKey,
    }) as unknown as typeof styles;

    return null;
  };

  act(() => {
    TestRenderer.create(<Probe />);
  });

  return styles!;
};

describe("useTrayFrameStyles", () => {
  it("removes only transient fullscreen header spacing from a return measurement", () => {
    expect(
      resolveFullscreenReturnHeaderPadding({
        progress: 0,
        returningToSheet: true,
        hasHeader: true,
      }),
    ).toBe(16);
    expect(
      resolveFullscreenReturnHeaderPadding({
        progress: 1,
        returningToSheet: true,
        hasHeader: true,
      }),
    ).toBe(0);
    expect(
      resolveFullscreenReturnHeaderPadding({
        progress: 0,
        returningToSheet: false,
        hasHeader: true,
      }),
    ).toBe(0);
  });

  it("lets an opened sheet derive height from its children", () => {
    const styles = renderFrameStyles({});

    expect(styles.trayLayoutStyle.height).toBe(400);
  });

  it("keeps the shell intrinsic before the first content measurement", () => {
    const styles = renderFrameStyles({
      contentHeight: 0,
      contentHeightSnapshot: 0,
    });

    expect(styles.trayLayoutStyle.height).toBe("auto");
  });

  it("keeps trigger geometry on its opening snapshot", () => {
    const styles = renderFrameStyles({
      contentHeight: 580,
      originTargetContentHeight: 506,
      shouldUseOriginTransition: true,
    });

    expect(styles.trayLayoutStyle.height).toBe(612);
  });

  it("keeps expand-from-trigger geometry on the safe-area anchor", () => {
    const styles = renderFrameStyles({
      originProgress: 0,
      shouldUseOriginTransition: true,
    });

    const collapsedBottom = 20 + 2;
    const collapsedHeight = 50;
    const expectedTop = SCREEN_HEIGHT - collapsedBottom - collapsedHeight;

    expect(styles.trayLayoutStyle.top).toBe(expectedTop);
    expect(styles.footerContainerStyle.top).toBe(expectedTop);
  });

  it("keeps fullscreen-footer origins aligned with the fixed footer anchor", () => {
    const styles = renderFrameStyles({
      originProgress: 0,
      shouldUseOriginTransition: true,
      transitionOrigin: "fullScreenFooter",
    });

    const collapsedBottom = HORIZONTAL_MARGIN + TRAY_FOOTER_PADDING_BOTTOM;
    const collapsedHeight = 50;
    const expectedTop = SCREEN_HEIGHT - collapsedBottom - collapsedHeight;

    expect(styles.trayLayoutStyle.top).toBe(expectedTop);
    expect(styles.footerContainerStyle.top).toBe(expectedTop);
  });

  it("releases a concrete return height after fullscreen cleanup", () => {
    let styles: FrameStyles | null = null;

    const Probe = ({ prepared }: { prepared: boolean }) => {
      styles = useTrayFrameStyles({
        bottom: 20,
        contentHeight: shared(320),
        contentHeightSnapshot: 320,
        footerHeight: shared(80),
        surfaceOpacity: shared(1),
        fullScreen: false,
        fullScreenBoundaryTransition: false,
        hasFooter: shared(true),
        morphProgress: shared(1),
        originProgress: shared(1),
        originTargetContentHeight: shared(320),
        preparedSheetFrame: prepared
          ? {
              endpointKey: "target",
              generation: 7,
              totalHeight: 400,
              contentHeight: 320,
            }
          : undefined,
        shouldUseOriginTransition: false,
        transition: undefined,
        transitionGeneration: prepared ? 7 : undefined,
        transitionTargetKey: "target",
      }) as unknown as typeof styles;

      return null;
    };

    let renderer: TestRenderer.ReactTestRenderer | null = null;

    act(() => {
      renderer = TestRenderer.create(
        <Probe prepared />,
      );
    });

    // a fullscreen return owns a concrete sheet frame for a while
    expect(styles!.trayLayoutStyle.height).toBe(400);

    act(() => {
      renderer!.update(<Probe prepared={false} />);
    });

    // cleanup keeps the promoted endpoint so releasing the frame triggers no second intrinsic layout pass
    expect(styles!.trayLayoutStyle.height).toBe(400);
  });

  it("keeps fullscreen geometry explicit", () => {
    const styles = renderFrameStyles({ fullScreen: true });

    expect(styles.trayLayoutStyle.height).toBe(SCREEN_HEIGHT);
    expect(styles.trayLayoutStyle.borderRadius).toBe(BORDER_RADIUS);
    expect(styles.presentationFrameStyle?.height).toBe(SCREEN_HEIGHT);
    expect(styles.footerContainerStyle.borderTopLeftRadius).toBe(0);
    expect(styles.footerContainerStyle.borderTopRightRadius).toBe(0);
    expect(styles.footerContainerStyle.borderBottomLeftRadius).toBe(
      BORDER_RADIUS,
    );
    expect(styles.footerContainerStyle.borderBottomRightRadius).toBe(
      BORDER_RADIUS,
    );
  });

  it("keeps ordinary step footers fixed", () => {
    const sheet = renderFrameStyles({
      fullScreen: false,
      fullScreenBoundaryTransition: false,
    });

    expect(sheet.footerContainerStyle.left).toBe(8);
    expect(sheet.footerContainerStyle.right).toBe(8);
    expect(sheet.footerContainerStyle.bottom).toBe(HORIZONTAL_MARGIN);
  });

  it("keeps the footer vertically fixed while entering fullscreen", () => {
    const entering = renderFrameStyles({
      fullScreen: false,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: false,
      fullScreenBoundaryTargetFullScreen: true,
      morphProgress: 0,
    });
    const settled = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: false,
      fullScreenBoundaryTargetFullScreen: true,
      morphProgress: 1,
    });

    expect(entering.footerContainerStyle.left).toBe(8);
    expect(entering.footerContainerStyle.right).toBe(8);
    expect(entering.footerContainerStyle.bottom).toBe(HORIZONTAL_MARGIN);
    expect(settled.footerContainerStyle.left).toBe(0);
    expect(settled.footerContainerStyle.right).toBe(0);
    expect(settled.footerContainerStyle.bottom).toBe(HORIZONTAL_MARGIN);
  });

  it("uses matching shell and footer anchors when returning to a sheet", () => {
    const settledFullscreen = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: false,
      morphProgress: 1,
    });
    const source = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: true,
      fullScreenBoundaryTargetFullScreen: false,
      morphProgress: 0,
    });
    const target = renderFrameStyles({
      fullScreen: false,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: true,
      fullScreenBoundaryTargetFullScreen: false,
      morphProgress: 1,
    });

    expect(settledFullscreen.footerContainerStyle.bottom).toBe(
      HORIZONTAL_MARGIN,
    );
    // fullscreen and sheet footer frames share one anchor so a return never drops
    expect(source.footerContainerStyle.bottom).toBe(
      settledFullscreen.footerContainerStyle.bottom,
    );
    expect(target.footerContainerStyle.bottom).toBe(HORIZONTAL_MARGIN);
    expect(source.trayLayoutStyle.top).toBe(0);
    expect(target.trayLayoutStyle.top).toBe(
      SCREEN_HEIGHT - HORIZONTAL_MARGIN - 400,
    );
  });

  it("keeps boundary content bounded to the source viewport until morph begins", () => {
    const source = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: false,
      fullScreenBoundaryTargetFullScreen: true,
      morphProgress: 0,
      transitionGeneration: 7,
      transitionStartedGeneration: 0,
    });
    const target = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: false,
      fullScreenBoundaryTargetFullScreen: true,
      morphProgress: 1,
      transitionGeneration: 7,
      transitionStartedGeneration: 7,
    });

    expect(source.contentFrameStyle.position).toBe("absolute");
    expect(source.contentBoundarySourceStyle?.position).toBe("absolute");
    expect(source.contentBoundarySourceStyle?.width).toBe(
      SCREEN_WIDTH - HORIZONTAL_MARGIN * 2,
    );
    expect(source.contentFrameStyle.width).toBe(
      SCREEN_WIDTH - HORIZONTAL_MARGIN * 2,
    );
    expect(target.contentFrameStyle.position).toBe("absolute");
    expect(target.contentBoundarySourceStyle?.width).toBe(
      SCREEN_WIDTH - HORIZONTAL_MARGIN * 2,
    );
    expect(target.contentFrameStyle.top).toBe(0);
    expect(target.contentFrameStyle.bottom).toBe(0);
    expect(
      (target.contentFrameStyle as { width?: number }).width,
    ).toBe(SCREEN_WIDTH);
    expect(source.trayLayoutStyle.left).toBe(8);
    expect(target.trayLayoutStyle.left).toBe(0);
  });

  it("joins shell geometry when the shared content clock starts", () => {
    const styles = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: false,
      fullScreenBoundaryTargetFullScreen: true,
      morphProgress: 1,
      transitionGeneration: 7,
      transitionStartedGeneration: 7,
      transitionLayoutStartedGeneration: 0,
    });

    expect(styles.trayLayoutStyle.left).toBe(0);
    expect(styles.footerContainerStyle.left).toBe(0);
  });

  it("keeps the incoming fullscreen root inside the bounded source viewport", () => {
    const source = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
      transitionGeneration: 7,
      transitionStartedGeneration: 0,
    });
    const target = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
      transitionGeneration: 7,
      transitionStartedGeneration: 7,
    });

    expect(source.contentViewportStyle).toEqual({
      flex: 0,
      height: 320,
    });
    expect(source.contentBoundarySourceViewportStyle).toEqual({
      minHeight: 320,
    });
    expect(target.contentViewportStyle).toEqual({
      flex: 1,
      height: undefined,
    });
    expect(target.contentBoundarySourceViewportStyle).toEqual({
      minHeight: 320,
    });
  });

  it("leases a nonzero source content frame before fullscreen clock start", () => {
    const styles = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: false,
      fullScreenBoundaryTargetFullScreen: true,
      preparedSheetFrameHeight: 500,
      preparedSheetFrameGeneration: 7,
      preparedSheetFrameEndpoint: "source",
      transitionGeneration: 7,
      transitionStartedGeneration: 0,
      morphProgress: 0,
    });

    expect(styles.contentBoundarySourceStyle?.height).toBe(500);
    expect(styles.contentBoundarySourceViewportStyle).toEqual({
      minHeight: 420,
    });
    expect(styles.contentFrameStyle.height).toBe(500);
  });

  it("clears fullscreen-only animated content geometry when returning to a sheet", () => {
    const styles = renderFrameStyles({
      fullScreen: false,
      fullScreenBoundaryTransition: false,
    });

    expect(styles.contentFrameStyle.position).toBe("relative");
    expect(styles.contentFrameStyle.top).toBe(0);
    expect(styles.contentFrameStyle.bottom).toBe(0);
    expect(styles.contentFrameStyle.width).toBe("auto");
    expect(styles.trayLayoutStyle.width).toBe("auto");
  });

  it("keeps a sheet-boundary content layer at its target width", () => {
    const styles = renderFrameStyles({
      fullScreen: false,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: true,
      fullScreenBoundaryTargetFullScreen: false,
      morphProgress: 0,
    });

    expect(
      (styles.contentFrameStyle as { width?: number }).width,
    ).toBe(
      SCREEN_WIDTH - HORIZONTAL_MARGIN * 2,
    );
    expect(styles.contentFrameStyle.position).toBe("absolute");
    expect(styles.contentFrameStyle.top).toBe(0);
    expect(styles.contentFrameStyle.bottom).toBe(0);
  });

  it("leases the source sheet frame before fullscreen takes ownership", () => {
    const styles = renderFrameStyles({
      fullScreen: false,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: false,
      fullScreenBoundaryTargetFullScreen: true,
      preparedSheetFrameHeight: 500,
      preparedSheetFrameGeneration: 7,
      preparedSheetFrameEndpoint: "source",
      transitionGeneration: 7,
      morphProgress: 0,
    });

    expect(styles.trayLayoutStyle.height).toBe(500);
    expect(styles.trayLayoutStyle.top).toBe(
      SCREEN_HEIGHT - HORIZONTAL_MARGIN - 500,
    );
    expect(styles.trayLayoutStyle.bottom).toBe("auto");
  });

  it("ignores a prepared sheet frame from a previous boundary", () => {
    const styles = renderFrameStyles({
      fullScreen: false,
      fullScreenBoundaryTransition: true,
      preparedSheetFrameHeight: 500,
      preparedSheetFrameGeneration: 6,
      preparedSheetFrameEndpoint: "source",
      transitionGeneration: 7,
      transitionStartedGeneration: 7,
      transitionLayoutStartedGeneration: 7,
      transitionCompletedGeneration: 7,
    });

    expect(styles.trayLayoutStyle.height).toBe(400);
  });

  it("ignores a current-generation frame for an unrelated endpoint", () => {
    const styles = renderFrameStyles({
      fullScreen: false,
      fullScreenBoundaryTransition: true,
      preparedSheetFrameHeight: 500,
      preparedSheetFrameGeneration: 7,
      preparedSheetFrameEndpoint: "unrelated",
      transitionGeneration: 7,
      transitionSourceKey: "source",
      transitionTargetKey: "target",
      transitionStartedGeneration: 7,
      transitionLayoutStartedGeneration: 7,
      transitionCompletedGeneration: 7,
    });

    expect(styles.trayLayoutStyle.height).toBe(400);
  });

  it("leaves concrete presentation frames disabled during a fullscreen boundary", () => {
    const styles = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
    });

    expect(styles.presentationFrameStyle).toBeUndefined();
  });

  it("holds the source frame when a new generation sees stale completed progress", () => {
    const styles = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: false,
      fullScreenBoundaryTargetFullScreen: true,
      morphProgress: 1,
      transitionGeneration: 3,
      transitionStartedGeneration: 2,
      transitionLayoutStartedGeneration: 2,
      transitionCompletedGeneration: 2,
    });

    expect(styles.trayLayoutStyle.left).toBe(HORIZONTAL_MARGIN);
    expect(styles.footerContainerStyle.left).toBe(HORIZONTAL_MARGIN);
    expect(styles.footerContainerStyle.right).toBe(HORIZONTAL_MARGIN);
  });

  it("uses measured sheet geometry while returning from fullscreen", () => {
    const styles = renderFrameStyles({
      preparedSheetFrameHeight: 400,
      preparedSheetFrameEndpoint: "target",
      preparedSheetFrameGeneration: 7,
      transitionGeneration: 7,
      transitionTargetKey: "target",
    });

    expect(styles.trayLayoutStyle.height).toBe(400);
    expect(styles.presentationFrameStyle?.height).toBe(400);
  });

  it("re-derives a prepared frame when the footer measures larger", () => {
    const styles = renderFrameStyles({
      footerHeight: 100,
      preparedSheetFrameHeight: 400,
      preparedSheetFrameContentHeight: 320,
      preparedSheetFrameEndpoint: "target",
      preparedSheetFrameGeneration: 7,
      transitionGeneration: 7,
      transitionTargetKey: "target",
    });

    expect(styles.trayLayoutStyle.height).toBe(420);
  });

  it("holds the fullscreen source frame while an uncached sheet target measures", () => {
    const styles = renderFrameStyles({
      fullScreen: false,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: true,
      fullScreenBoundaryTargetFullScreen: false,
      morphProgress: 1,
      transitionGeneration: 9,
      transitionStartedGeneration: 9,
      transitionLayoutStartedGeneration: 9,
      transitionCompletedGeneration: 0,
      transitionTargetKey: "target",
    });

    expect(styles.trayLayoutStyle.height).toBe(SCREEN_HEIGHT);
    expect(styles.contentViewportStyle.flex).toBe(0);
  });

  it("keeps the outgoing fullscreen viewport intact before the sheet snapshot commits", () => {
    const styles = renderFrameStyles({
      fullScreen: true,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: true,
      fullScreenBoundaryTargetFullScreen: false,
      morphProgress: 0,
      transitionGeneration: 9,
      transitionStartedGeneration: 0,
      transitionCompletedGeneration: 0,
    });

    expect(styles.trayLayoutStyle.height).toBe(SCREEN_HEIGHT);
    expect(styles.contentViewportStyle).toEqual({
      flex: 1,
      height: undefined,
    });
  });

  it("does not re-enter the measurement hold after the boundary completes", () => {
    const styles = renderFrameStyles({
      fullScreen: false,
      fullScreenBoundaryTransition: true,
      fullScreenBoundarySourceFullScreen: true,
      fullScreenBoundaryTargetFullScreen: false,
      morphProgress: 1,
      transitionGeneration: 9,
      transitionStartedGeneration: 9,
      transitionLayoutStartedGeneration: 9,
      transitionCompletedGeneration: 9,
      transitionTargetKey: "target",
      contentHeight: 411,
    });

    expect(styles.trayLayoutStyle.height).toBe(491);
    expect(styles.contentViewportStyle).toEqual({});
  });

  it("lays trigger-origin content out at the sheet width at every origin progress", () => {
    const sheetWidth = SCREEN_WIDTH - HORIZONTAL_MARGIN * 2;

    for (const originProgress of [0, 0.5, 1]) {
      const styles = renderFrameStyles({
        shouldUseOriginTransition: true,
        originProgress,
      });

      // a fixed centered width means text never rewraps as the shell narrows, so the measured height cannot drift
      expect(styles.contentFrameStyle.width).toBe(sheetWidth);
      expect(styles.contentFrameStyle.alignSelf).toBe("center");
    }
  });

  it("keeps ordinary and fullscreen content stretched to the shell", () => {
    const sheet = renderFrameStyles({});
    const fullScreen = renderFrameStyles({
      shouldUseOriginTransition: true,
      fullScreen: true,
    });

    expect(sheet.contentFrameStyle.width).toBe("auto");
    expect(sheet.contentFrameStyle.alignSelf).toBe("stretch");
    expect(fullScreen.contentFrameStyle.width).toBe("auto");
    expect(fullScreen.contentFrameStyle.alignSelf).toBe("stretch");
  });

  it("starts the trigger-origin shell on the collapsed trigger frame", () => {
    const styles = renderFrameStyles({
      shouldUseOriginTransition: true,
      originProgress: 0,
    });

    expect(styles.trayLayoutStyle.left).toBe(
      EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN,
    );
    expect(styles.trayLayoutStyle.width).toBe(
      SCREEN_WIDTH - EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN * 2,
    );
    expect(styles.trayLayoutStyle.height).toBe(
      EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT,
    );
  });

  it("keeps an explicit interpolated height during origin expansion", () => {
    const styles = renderFrameStyles({ shouldUseOriginTransition: true });

    expect(typeof styles.trayLayoutStyle.height).toBe("number");
    expect(styles.trayLayoutStyle.height).toBeGreaterThan(320);
  });

  describe("measured trigger origin", () => {
    // the fixed bottom frame for the probe's 20pt safe area
    const FALLBACK_FRAME = {
      x: EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN,
      y: SCREEN_HEIGHT - (20 + 2) - EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT,
      width: SCREEN_WIDTH - EXPAND_FROM_TRIGGER_COLLAPSED_HORIZONTAL_MARGIN * 2,
      height: EXPAND_FROM_TRIGGER_COLLAPSED_HEIGHT,
    };
    const ORIGIN_KEYS = [
      "trayLayoutStyle",
      "footerContainerStyle",
      "footerBackingFrameStyle",
    ] as const;

    it.each([0, 1])(
      "gives a trigger on the fixed bottom frame the same geometry as no trigger at progress %d",
      (originProgress) => {
        const unmeasured = renderFrameStyles({
          shouldUseOriginTransition: true,
          originProgress,
        });
        const measured = renderFrameStyles({
          shouldUseOriginTransition: true,
          originProgress,
          originFrame: FALLBACK_FRAME,
        });

        for (const key of ORIGIN_KEYS) {
          expect(measured[key]).toEqual(unmeasured[key]);
        }
      },
    );

    it("starts the shell and footer on a trigger anywhere on screen", () => {
      const frame = { x: 40, y: 300, width: 120, height: 44 };
      const styles = renderFrameStyles({
        shouldUseOriginTransition: true,
        originProgress: 0,
        originFrame: frame,
      });

      expect(styles.trayLayoutStyle).toMatchObject({
        left: 40,
        top: 300,
        width: 120,
        height: 44,
        borderRadius: 22,
      });
      expect(styles.footerContainerStyle).toMatchObject({
        left: 40,
        top: 300,
        width: 120,
        height: 44,
        borderBottomLeftRadius: 22,
      });
      expect(styles.footerBackingFrameStyle.height).toBe(44);
    });

    it("still lands on the sheet frame when fully open", () => {
      const open = renderFrameStyles({
        shouldUseOriginTransition: true,
        originProgress: 1,
      });
      const fromTrigger = renderFrameStyles({
        shouldUseOriginTransition: true,
        originProgress: 1,
        originFrame: { x: 40, y: 300, width: 120, height: 44 },
      });

      expect(fromTrigger.trayLayoutStyle).toEqual(open.trayLayoutStyle);
      expect(fromTrigger.footerContainerStyle).toEqual(
        open.footerContainerStyle,
      );
    });

    it.each([
      { sits: "on the safe area", triggerBottom: 20, rests: 18 },
      { sits: "below the safe area", triggerBottom: 14, rests: 12 },
      { sits: "at the screen's edge", triggerBottom: 0, rests: HORIZONTAL_MARGIN },
      { sits: "above the safe area", triggerBottom: 60, rests: 20 },
    ])("reaches past a trigger that sits $sits", ({ triggerBottom, rests }) => {
      const height = 50;
      const { trayLayoutStyle, footerContainerStyle } = renderFrameStyles({
        shouldUseOriginTransition: true,
        originProgress: 1,
        originFrame: {
          x: 24,
          y: SCREEN_HEIGHT - triggerBottom - height,
          width: SCREEN_WIDTH - 48,
          height,
        },
      });

      // the sheet and its fixed footer end on the same edge
      for (const style of [trayLayoutStyle, footerContainerStyle]) {
        expect(
          SCREEN_HEIGHT - (style.top as number) - (style.height as number),
        ).toBeCloseTo(rests);
      }
    });

    it("ignores a frame with no size", () => {
      const unmeasured = renderFrameStyles({
        shouldUseOriginTransition: true,
        originProgress: 0,
      });
      const empty = renderFrameStyles({
        shouldUseOriginTransition: true,
        originProgress: 0,
        originFrame: { x: 10, y: 10, width: 0, height: 0 },
      });

      expect(empty.trayLayoutStyle).toEqual(unmeasured.trayLayoutStyle);
    });
  });
});
