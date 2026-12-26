import {
  CountryOptionsShape,
  FlagBadgeShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Bullet,
  Heading,
  Lines,
  type SkeletonStep,
  ValueRows,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 117,
    body: <CountryOptionsShape names={[64, 134, 54, 46]} detail={123} />,
  },
  {
    title: 63,
    back: true,
    info: true,
    tapsInfo: true,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={178} />
        <Lines widths={[268]} />
        <ValueRows
          rows={[
            [84, 34],
            [93, 35],
            [95, 35],
          ]}
        />
      </>
    ),
  },
  {
    title: 147,
    back: true,
    footer: true,
    body: (
      <>
        <FlagBadgeShape />
        <Heading width={198} />
        <Lines widths={[286, 211]} />
        <Bullet width={128} />
        <Bullet width={165} />
        <Bullet width={178} />
      </>
    ),
  },
];
