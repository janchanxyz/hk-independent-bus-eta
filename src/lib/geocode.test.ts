import { describe, expect, it } from "vitest";
import { matchStops } from "./geocode";
import type { StopList } from "hk-bus-eta";

const stopList = {
  s1: { name: { zh: "旺角", en: "Mong Kok" }, location: { lat: 22.3, lng: 114.1 } },
  s2: { name: { zh: "尖沙咀", en: "Tsim Sha Tsui" }, location: { lat: 22.29, lng: 114.17 } },
} as unknown as StopList;

describe("matchStops", () => {
  it("matches Chinese query", () => {
    const hits = matchStops("旺角", stopList, "zh", "車站");
    expect(hits).toHaveLength(1);
    expect(hits[0].label).toContain("旺角");
  });

  it("matches English query case-insensitively", () => {
    const hits = matchStops("mong", stopList, "en", "Stops");
    expect(hits[0].label).toContain("Mong Kok");
  });

  it("returns empty for blank", () => {
    expect(matchStops("", stopList, "zh", "車站")).toEqual([]);
  });
});
