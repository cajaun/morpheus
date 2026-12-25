import { View } from "react-native";
import { ActionCard } from "@/features/components/kit/skeleton";
import {
  Card,
  Dot,
  Field,
  Lines,
  ListLine,
  type SkeletonStep,
  Stack,
  Tap,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 221,
    body: (
      <Stack gap={12}>
        <Tap>
          <ActionCard title={124} detail={[165, 170, 107]} />
        </Tap>
        <ActionCard title={179} detail={[230, 152, 77]} />
        <ActionCard title={172} detail={[208, 219, 34]} />
      </Stack>
    ),
  },
  {
    title: 170,
    footer: true,
    body: (
      <View style={{ paddingHorizontal: 12 }}>
        {[56, 74, 84, 79, 129, 62].map((width, index) => (
          <ListLine key={index} lead={22} title={width} height={56} />
        ))}
      </View>
    ),
  },
  {
    title: 157,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Field width={70} height={56} />
        <Card style={{ borderRadius: 20, height: 170, padding: 16 }}>
          <Lines widths={[260, 250, 90]} />
        </Card>
      </>
    ),
  },
  {
    title: 160,
    footer: true,
    body: (
      <Card
        style={{
          alignItems: "center",
          borderRadius: 28,
          gap: 18,
          height: 288,
          paddingTop: 33,
        }}
      >
        <Dot size={84} tone="soft" />
        <Lines
          widths={[204, 256, 227, 205, 195]}
          size="medium"
          align="center"
        />
      </Card>
    ),
  },
  {
    title: 146,
    keyboard: true,
    footer: true,
    body: (
      <>
        <Lines widths={[260, 303, 128]} />
        <Field width={50} height={56} />
        <Field width={120} height={56} />
        {/* the keyboard leaves no room for the row under these */}
      </>
    ),
  },
];
