import { View } from "react-native";
import { NameShape, OwnButton } from "@/features/components/kit/skeleton";
import {
  Heading,
  Lines,
  type SkeletonStep,
  StepButton,
  Tap,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 138,
    body: (
      <>
        <Lines widths={[283, 50]} tone="strong" />
        <Lines widths={[264, 263, 197]} size="medium" />
        <OwnButton above={8} />
      </>
    ),
  },
  {
    title: 103,
    back: true,
    body: (
      <>
        <Heading width={197} />
        <Lines widths={[264, 269, 278, 208, 302, 258]} size="medium" />
        <Lines widths={[296, 276, 281, 272, 315, 251]} size="medium" />
        <OwnButton above={8} />
      </>
    ),
  },
  {
    screen: true,
    keyboard: true,
    info: true,
    page: { index: 0, count: 3 },
    body: (
      <>
        <NameShape />
        <View style={{ bottom: 36, left: -4, position: "absolute", right: -4 }}>
          <Tap>
            <StepButton />
          </Tap>
        </View>
      </>
    ),
  },
  {
    title: 160,
    back: true,
    body: (
      <>
        <Heading width={143} />
        <Lines widths={[287, 283, 230]} size="medium" />
        <OwnButton above={8} />
      </>
    ),
  },
];
