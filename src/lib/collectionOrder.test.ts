import { describe, expect, it } from "vitest";
import { reorderCollections, defaultCollections } from "./collectionOrder";

describe("reorderCollections", () => {
  it("moves an item forward", () => {
    const list = defaultCollections();
    expect(list.map((c) => c.name)).toEqual(["Home", "Work"]);
    const next = reorderCollections(list, 0, 1);
    expect(next.map((c) => c.name)).toEqual(["Work", "Home"]);
  });

  it("no-ops on out-of-range", () => {
    const list = defaultCollections();
    expect(reorderCollections(list, -1, 0)).toBe(list);
    expect(reorderCollections(list, 0, 9)).toBe(list);
  });
});

describe("defaultCollections", () => {
  it("includes Home and Work", () => {
    const d = defaultCollections();
    expect(d[0].name).toBe("Home");
    expect(d[1].name).toBe("Work");
    expect(d[1].schedules).toHaveLength(5);
  });
});
