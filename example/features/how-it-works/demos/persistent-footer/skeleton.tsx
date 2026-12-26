import {
  CountryOptionsShape,
  FlagBadgeShape,
  FlagStackShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Heading,
  Lines,
  type SkeletonStep,
  ValueRows,
} from "@/shared/skeleton";

export const STEPS: readonly SkeletonStep[] = [
  {
    title: 137,
    footer: true,
    body: (
      <>
        <FlagStackShape count={5} />
        <Heading width={229} />
        <Lines widths={[244, 295]} />
      </>
    ),
  },
  {
    title: 117,
    back: true,
    footer: true,
    split: true,
    body: (
      <CountryOptionsShape
        names={[64, 134, 112, 46, 51]}
        detail={123}
        selected={0}
      />
    ),
  },
  {
    title: 114,
    back: true,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={134} />
        <Lines widths={[307, 187]} />
        <ValueRows
          rows={[
            [91, 75],
            [40, 34],
          ]}
        />
      </>
    ),
  },
];
