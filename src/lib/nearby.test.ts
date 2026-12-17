import { describe, it, expect } from "vitest";
import { getNearbyRouteStrings, parseRouteStrings } from "./nearby";
import type { RouteList, StopList } from "hk-bus-eta";

const stopList: StopList = {
  A: { name: { zh: "站A", en: "Stop A" }, location: { lat: 22.3, lng: 114.17 } } as any,
  B: { name: { zh: "站B", en: "Stop B" }, location: { lat: 22.301, lng: 114.171 } } as any,
  C: { name: { zh: "站C", en: "Stop C" }, location: { lat: 22.4, lng: 114.2 } } as any,
};

const routeList: RouteList = {
  r1: {
    route: "1",
    co: ["kmb"],
    serviceType: "1",
    stops: { kmb: ["A", "B"] },
    dest: { zh: "X", en: "X" },
    orig: { zh: "Y", en: "Y" },
  } as any,
  r2: {
    route: "2",
    co: ["kmb"],
    serviceType: "1",
    stops: { kmb: ["C"] },
    dest: { zh: "X", en: "X" },
    orig: { zh: "Y", en: "Y" },
  } as any,
};

describe("getNearbyRouteStrings", () => {
  it("groups nearby bus routes within range", () => {
    const grouped = getNearbyRouteStrings({
      geolocation: { lat: 22.3, lng: 114.17 },
      stopList,
      routeList,
      isRouteFilter: false,
      isTodayHoliday: false,
      serviceDayMap: {},
      searchRange: 200,
    });
    const items = parseRouteStrings(grouped.bus);
    expect(items.some((i) => i.routeId === "r1")).toBe(true);
    expect(items.some((i) => i.routeId === "r2")).toBe(false);
  });
});

describe("parseRouteStrings", () => {
  it("parses pipe joined route/seq", () => {
    expect(parseRouteStrings("a/0|b/2||")).toEqual([
      { routeId: "a", seq: 0 },
      { routeId: "b", seq: 2 },
    ]);
  });
});
