import {
  FlagBadgeShape,
  PlaceShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Field,
  Heading,
  Lines,
  ScrollArea,
  type SkeletonStep,
  ValueRows,
} from "@/shared/skeleton";

// the text in each field
const FIELDS = [76, 147, 85, 32, 75, 116, 270];

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 135,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={261} />
        <Lines widths={[276, 240]} />
      </>
    ),
  },
  {
    title: 84,
    back: true,
    keyboard: true,
    footer: true,
    scrolls: true,
    body: (
      <ScrollArea gap={10}>
        <PlaceShape title={64} detail={144} />
        {FIELDS.map((width) => (
          <Field key={width} width={width} />
        ))}
      </ScrollArea>
    ),
  },
  {
    title: 64,
    back: true,
    footer: true,
    body: (
      <>
        <PlaceShape title={92} detail={115} />
        <ValueRows
          rows={[
            [51, 156],
            [78, 74],
          ]}
        />
      </>
    ),
  },
];
