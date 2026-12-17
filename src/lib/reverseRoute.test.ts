import { describe, expect, it } from "vitest";
import { findReverseRouteId, nearestStopSeq } from "./reverseRoute";
import type { RouteList, StopList } from "hk-bus-eta";

const stopList = {
  a: { name: { zh: "A", en: "A" }, location: { lat: 22.3, lng: 114.1 } },
  b: { name: { zh: "B", en: "B" }, location: { lat: 22.31, lng: 114.12 } },
  c: { name: { zh: "C", en: "C" }, location: { lat: 22.32, lng: 114.13 } },
} as unknown as StopList;

const routeList = {
  "1+1": {
    route: "1",
    co: ["kmb"],
    dest: { zh: "C", en: "C" },
    orig: { zh: "A", en: "A" },
    stops: { kmb: ["a", "b", "c"] },
    freq: null,
  },
  "1+2": {
    route: "1",
    co: ["kmb"],
    dest: { zh: "A", en: "A" },
    orig: { zh: "C", en: "C" },
    stops: { kmb: ["c", "b", "a"] },
    freq: null,
  },
} as unknown as RouteList;

describe("findReverseRouteId", () => {
  it("finds the opposite direction", () => {
    const id = findReverseRouteId({
      routeId: "1+1",
      routeList,
      stopList,
      holidays: [],
      serviceDayMap: {},
    });
    expect(id).toBe("1+2");
  });
});

describe("nearestStopSeq", () => {
  it("maps to nearest stop on reverse", () => {
    expect(nearestStopSeq("1+2", "b", routeList, stopList)).toBe(1);
  });
});
