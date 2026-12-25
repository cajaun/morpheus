import { ActionCard, OwnButton } from "@/features/components/kit/skeleton";
import { Field, Lines, type SkeletonStep, Tap } from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 136,
    body: (
      <>
        <Tap>
          <ActionCard title={130} detail={[226, 162]} />
        </Tap>
        <ActionCard title={139} detail={[205, 184]} />
        <ActionCard title={71} detail={[227, 207]} />
      </>
    ),
  },
  {
    title: 184,
    back: true,
    keyboard: true,
    body: (
      <>
        <Field width={150} height={56} />
        <Lines
          widths={[267, 245]}
          size="large"
          align="center"
          style={{ paddingVertical: 21 }}
        />
        <OwnButton above={8} />
      </>
    ),
  },
];
