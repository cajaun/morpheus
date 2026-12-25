import { View } from "react-native";
import {
  Bar,
  Bullet,
  Card,
  Choice,
  Heading,
  Lines,
  Segments,
  type SkeletonStep,
  Stack,
  Tap,
} from "@/shared/skeleton";

// the box in the middle of its size
const BoxShape = () => (
  <Card style={{ borderRadius: 14, height: 80, width: 88 }}>
    <View style={{ alignItems: "center", paddingTop: 14 }}>
      <Bar width={30} />
    </View>
  </Card>
);

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 135,
    body: (
      <>
        <Heading width={149} />
        <Lines widths={[289, 307, 272, 203]} />
        <Stack gap={10}>
          <Tap>
            <Choice title={134} detail={186} />
          </Tap>
          <Choice title={153} detail={200} />
        </Stack>
      </>
    ),
  },
  {
    title: 109,
    back: true,
    info: true,
    tapsInfo: true,
    footer: true,
    body: (
      <Stack gap={14}>
        <View
          style={{
            alignItems: "center",
            height: 124,
            justifyContent: "center",
          }}
        >
          <BoxShape />
        </View>
        <View style={{ alignItems: "center", gap: 2 }}>
          <Heading width={168} />
          <Lines widths={[131]} size="small" />
        </View>
        <Segments count={4} selected={1} />
        <Segments count={4} selected={1} />
      </Stack>
    ),
  },
  {
    title: 199,
    back: true,
    footer: true,
    body: (
      <>
        <Heading width={230} />
        <Lines widths={[259, 302, 219]} />
        <Bullet width={260} />
        <Bullet width={250} />
      </>
    ),
  },
];
