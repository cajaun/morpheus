import { View } from "react-native";
import { NotificationShape } from "@/features/how-it-works/parcel/skeleton";
import {
  Bar,
  Field,
  Heading,
  Inline,
  Lines,
  type SkeletonStep,
  useSkeletonColors,
} from "@/shared/skeleton";

// two groups of three boxes, the first one outlined
const CodeShape = () => {
  const colors = useSkeletonColors();
  const group = (from: number) => (
    <Inline gap={8} style={{ flex: 1 }}>
      {[0, 1, 2].map((index) => (
        <View
          key={index}
          style={{
            alignItems: "center",
            borderColor: from + index === 0 ? colors.accent : colors.soft,
            borderRadius: 14,
            borderWidth: 3,
            flex: 1,
            height: 50,
            justifyContent: "center",
          }}
        >
          <Bar width={14} />
        </View>
      ))}
    </Inline>
  );

  return (
    <Inline gap={8}>
      {group(0)}
      <Bar width={8} tone="soft" />
      {group(3)}
    </Inline>
  );
};

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 173,
    footer: true,
    body: (
      <>
        <NotificationShape title={179} body={202} />
        <Heading width={221} />
        <Lines widths={[316, 307, 305, 53]} />
      </>
    ),
  },
  {
    title: 183,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={150} />
        <Lines widths={[309, 16]} size="small" />
      </>
    ),
  },
  {
    title: 136,
    back: true,
    keyboard: true,
    footer: true,
    body: (
      <>
        <CodeShape />
        <Lines widths={[267]} size="small" />
      </>
    ),
  },
];
