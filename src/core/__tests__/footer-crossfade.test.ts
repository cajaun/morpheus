import { describe, expect, it } from "@jest/globals";
import {
  createStepFooterStore,
  type TrayStepFooterPayload,
} from "../step-footer/placement-store";

const step = (
  trayId: string,
  node: string,
  generation: number,
  overrides: Partial<TrayStepFooterPayload> = {},
): TrayStepFooterPayload => ({
  trayId,
  stepFooter: node,
  stepFooterKey: "default",
  isFirstRender: false,
  fullScreen: false,
  transitionContract: { generation },
  ...overrides,
});

describe("footer crossfade", () => {
  it("covers the last step's footer until the transition completes", () => {
    const store = createStepFooterStore();
    store.commit(step("one", "grey", 1, { isFirstRender: true }));
    store.commit(step("two", "purple", 2));

    expect(store.getSnapshot()).toMatchObject({
      node: "purple",
      placement: "pinned",
      layer: 1,
      covered: [{ node: "grey", layer: 0, generation: 2 }],
    });

    store.settle(1);
    expect(store.getSnapshot().covered).toHaveLength(1);
    store.settle(2);
    expect(store.getSnapshot()).toMatchObject({ layer: 1, covered: [] });
  });

  it("keeps every footer still on screen through quick step changes", () => {
    const store = createStepFooterStore();
    store.commit(step("one", "a", 1, { isFirstRender: true }));
    store.commit(step("two", "b", 2));
    store.commit(step("three", "c", 3));

    const layers = store.getSnapshot().covered.map((footer) => footer.layer);
    expect([...layers, store.getSnapshot().layer]).toEqual([0, 1, 2]);

    store.settle(3);
    expect(store.getSnapshot().covered).toHaveLength(0);
  });

  it("updates in place when the same step's button changes", () => {
    const store = createStepFooterStore();
    store.commit(step("one", "disabled", 1, { isFirstRender: true }));
    store.commit(step("one", "enabled", 2));

    expect(store.getSnapshot()).toMatchObject({
      node: "enabled",
      layer: 0,
      covered: [],
    });
  });

  it("leaves a shared root footer to update itself", () => {
    const store = createStepFooterStore();
    const shared = { stepFooterShared: true };
    store.commit(step("one", "root", 1, { ...shared, isFirstRender: true }));
    store.commit(step("two", "root again", 2, shared));

    expect(store.getSnapshot()).toMatchObject({ layer: 0, covered: [] });
  });

  it("drops covered footers when the next step has none", () => {
    const store = createStepFooterStore();
    store.commit(step("one", "a", 1, { isFirstRender: true }));
    store.commit(step("two", "b", 2));
    store.commit(step("three", "", 3, { stepFooterKey: null }));

    expect(store.getSnapshot()).toMatchObject({ key: null, covered: [] });
  });
});
