import { components } from "@/features/components";
import { howItWorks } from "@/features/how-it-works";
import type { Demo, DemoGroup } from "@/shared/demo/types";

export const demoGroups: readonly DemoGroup[] = [howItWorks, components];

export const findDemo = (id: string | undefined): Demo => {
  const demos = demoGroups.flatMap((group) => group.demos);

  return demos.find((demo) => demo.id === id) ?? demos[0]!;
};
