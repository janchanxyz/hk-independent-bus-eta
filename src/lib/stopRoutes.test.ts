import { describe, expect, it } from "vitest";
import { getDialogStops, routesAtStopKeys } from "./stopRoutes";
import type { Company, RouteList, StopMap } from "hk-bus-eta";

const routeList = {
  "1+a": {
    route: "1",
    co: ["kmb"] as Company[],
    stops: { kmb: ["s1", "s2"] },
    dest: { zh: "A", en: "A" },
    orig: { zh: "B", en: "B" },
    freq: null,
  },
  "2+a": {
    route: "2",
    co: ["ctb"] as Company[],
    stops: { ctb: ["s2", "s3"] },
    dest: { zh: "C", en: "C" },
    orig: { zh: "D", en: "D" },
    freq: null,
  },
} as unknown as RouteList;

describe("getDialogStops", () => {
  it("includes stopMap extras", () => {
    const stopMap = { s1: [["ctb", "s1x"]] } as unknown as StopMap;
    const keys = getDialogStops(["kmb"], { kmb: ["s1", "s2"] }, stopMap, 0);
    expect(keys[0]).toEqual(["kmb", "s1"]);
    expect(keys[1]).toEqual(["ctb", "s1x"]);
  });
});

describe("routesAtStopKeys", () => {
  it("finds routes serving the stop", () => {
    const keys = routesAtStopKeys([["kmb", "s2"], ["ctb", "s2"]], routeList);
    expect(keys.map((k) => k[0]).sort()).toEqual(["1+a", "2+a"]);
  });
});
