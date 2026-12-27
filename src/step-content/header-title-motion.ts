// a restart uses the previous frame's width so the title slides instead of jumping
export const resolveSettledTitleStartWidth = (
  progress: number,
  previousProgress: number | null,
  startWidth: number,
  width: number,
  previousWidth: number = width,
) => {
  "worklet";

  const transitionRestarted =
    previousProgress !== null && progress < previousProgress;

  if (transitionRestarted) {
    return previousWidth;
  }

  return progress >= 1 ? width : startWidth;
};

export const resolveCenteredTitleOffset = (
  rowWidth: number,
  titleWidth: number,
) => {
  "worklet";

  return Math.max(0, (rowWidth - titleWidth) / 2);
};

// center lets layout place the title and a number is the left edge the slide starts from
export type TrayTitleAnchor = "center" | number;

// a measured shift that lands as the keyboard starts would be animated by ios
// its first title change pins the layer where layout had it so the slide starts from the same place
export const resolveTitleAnchor = ({
  anchor,
  titleChanged,
  centered,
  layoutOffset,
}: {
  anchor: TrayTitleAnchor;
  titleChanged: boolean;
  centered: boolean;
  layoutOffset: number;
}): TrayTitleAnchor =>
  anchor === "center" && (titleChanged || !centered) ? layoutOffset : anchor;

export type TrayTitleSlide = {
  stepKey: string;
  centered: boolean;
  // where the title was in the step before
  sourceCentered: boolean;
};

export const resolveTitleSlide = (
  slide: TrayTitleSlide,
  stepKey: string,
  centered: boolean,
): TrayTitleSlide =>
  slide.stepKey === stepKey && slide.centered === centered
    ? slide
    : { stepKey, centered, sourceCentered: slide.centered };
