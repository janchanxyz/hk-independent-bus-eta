import { describe, it, expect } from "vitest";
import { normalizeRouteQuery, searchRoutes, filterRoutesByPrefix } from "./search";
import type { RouteList } from "hk-bus-eta";

const sample: RouteList = {
  "1+1+chailwan": {
    route: "1",
    co: ["kmb"],
    orig: { zh: "中環", en: "Central" },
    dest: { zh: "跑馬地", en: "Happy Valley" },
    stops: { kmb: ["A", "B"] },
  } as any,
  "104+1+chailwan": {
    route: "104",
    co: ["kmb", "ctb"],
    orig: { zh: "中環", en: "Central" },
    dest: { zh: "白田", en: "Pak Tin" },
    stops: { kmb: ["A"] },
  } as any,
  "1A+1+chailwan": {
    route: "1A",
    co: ["kmb"],
    orig: { zh: "尖沙咀", en: "TST" },
    dest: { zh: "中秀茂坪", en: "Sau Mau Ping" },
    stops: { kmb: ["A"] },
  } as any,
};

describe("normalizeRouteQuery", () => {
  it("uppercases and strips spaces", () => {
    expect(normalizeRouteQuery(" 1a ")).toBe("1A");
  });
});

describe("filterRoutesByPrefix", () => {
  it("filters by route number prefix", () => {
    const r = filterRoutesByPrefix(sample, "1");
    expect(r.map((x) => x.entry.route).sort()).toEqual(["1", "104", "1A"]);
  });

  it("exact-ish prefix 1A", () => {
    const r = filterRoutesByPrefix(sample, "1A");
    expect(r).toHaveLength(1);
    expect(r[0].entry.route).toBe("1A");
  });
});

describe("searchRoutes", () => {
  it("ranks exact route highest", () => {
    const r = searchRoutes(sample, "1", "zh");
    expect(r[0].entry.route).toBe("1");
    expect(r[0].score).toBe(1);
  });

  it("finds by destination text", () => {
    const r = searchRoutes(sample, "跑馬地", "zh");
    expect(r.some((x) => x.entry.route === "1")).toBe(true);
  });

  it("returns empty for blank query", () => {
    expect(searchRoutes(sample, "   ")).toEqual([]);
  });
});
