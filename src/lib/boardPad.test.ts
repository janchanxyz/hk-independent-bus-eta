import { describe, expect, it } from "vitest";
import { getPossibleChars } from "./boardPad";
import type { RouteList } from "hk-bus-eta";

const routeList = {
  "1+1": { route: "1", co: ["kmb"], dest: { zh: "A", en: "A" }, orig: { zh: "B", en: "B" }, stops: { kmb: ["s1"] } },
  "11+1": { route: "11", co: ["kmb"], dest: { zh: "A", en: "A" }, orig: { zh: "B", en: "B" }, stops: { kmb: ["s1"] } },
  "A11+1": { route: "A11", co: ["ctb"], dest: { zh: "A", en: "A" }, orig: { zh: "B", en: "B" }, stops: { ctb: ["s1"] } },
  "B1+1": { route: "B1", co: ["kmb"], dest: { zh: "A", en: "A" }, orig: { zh: "B", en: "B" }, stops: { kmb: ["s1"] } },
} as unknown as RouteList;

describe("getPossibleChars", () => {
  it("lists next digits and letters for empty prefix", () => {
    const chars = getPossibleChars(routeList, "", "all");
    expect(chars).toContain("1");
    expect(chars).toContain("A");
    expect(chars).toContain("B");
  });

  it("narrows after typing 1", () => {
    const chars = getPossibleChars(routeList, "1", "bus");
    expect(chars).toContain("1");
  });

  it("shows letter continuation for A", () => {
    const chars = getPossibleChars(routeList, "A", "all");
    expect(chars).toEqual(["1"]);
  });
});
