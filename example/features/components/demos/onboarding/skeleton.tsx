import { Heading, Lines, type SkeletonStep } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 154,
    footer: true,
    body: (
      <>
        <Heading width={187} />
        <Lines widths={[295, 311, 279, 308, 223]} size="medium" />
      </>
    ),
  },
  {
    title: 156,
    back: true,
    footer: true,
    body: (
      <>
        <Heading width={193} />
        <Lines widths={[281, 306, 297, 302, 308, 175]} size="medium" />
        <Lines widths={[295, 311, 279, 308, 223]} size="medium" />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    info: true,
    page: { index: 0, count: 4 },
    body: (
      <>
        <Lines widths={[256]} size="screen" tone="strong" />
        <Lines widths={[281, 306, 297, 302]} size="medium" />
        <Lines widths={[270, 269, 285, 277, 257]} size="medium" />
        <Lines
          widths={[270, 269, 315, 287, 318, 322, 275, 244, 318, 172]}
          size="medium"
        />
      </>
    ),
  },
  {
    title: 159,
    back: true,
    footer: true,
    body: (
      <>
        <Heading width={146} />
        <Lines widths={[281, 306, 297, 302, 308, 175]} size="medium" />
        <Lines
          widths={[270, 269, 285, 277, 256, 281, 263, 272, 65]}
          size="medium"
        />
      </>
    ),
  },
];
