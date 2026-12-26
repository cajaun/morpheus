import { View } from "react-native";
import {
  PlaceShape,
  RouteShape,
} from "@/features/how-it-works/parcel/skeleton";
import {
  Bar,
  Card,
  Chips,
  Divider,
  Dot,
  Field,
  Heading,
  Inline,
  Lines,
  ScreenTitle,
  type SkeletonStep,
  Tap,
  ValueRows,
} from "@/shared/skeleton";

// what the drawing on the page plays, step by step
export const STEPS: readonly SkeletonStep[] = [
  {
    title: 84,
    footer: true,
    body: (
      <>
        <RouteShape from={74} to={62} />
        <Heading width={257} />
        <Lines widths={[299, 307, 45]} />
      </>
    ),
  },
  {
    screen: true,
    footer: true,
    body: (
      <>
        <ScreenTitle title={[298, 32]} detail={[312, 124]} />
        <Card style={{ borderRadius: 28, gap: 18, padding: 24 }}>
          <Inline style={{ justifyContent: "space-between" }}>
            <View>
              <Bar width={116} size="title" />
              <Lines widths={[159, 115]} size="small" />
            </View>
            <Dot size={60} />
          </Inline>
          <Divider />
          <Tap>
            <Inline gap={10}>
              <Dot size={20} />
              <Bar width={86} />
            </Inline>
          </Tap>
        </Card>
        <ValueRows
          rows={[
            [51, 100],
            [58, 150],
          ]}
        />
      </>
    ),
  },
  {
    holds: true,
    screen: true,
    footer: true,
    body: null,
    over: {
      open: "slide",
      title: 101,
      footer: true,
      body: (
        <>
          <PlaceShape title={187} detail={115} />
          <Lines widths={[281, 273, 189]} />
          <Chips widths={[111, 78, 109, 112, 89, 141]} selected={0} />
        </>
      ),
    },
  },
  { holds: true, screen: true, footer: true, body: null },
  {
    title: 129,
    back: true,
    keyboard: true,
    footer: true,
    body: <Field width={223} height={136} lead={26} />,
  },
];
