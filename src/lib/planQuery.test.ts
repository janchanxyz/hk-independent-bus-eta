import { describe, it, expect } from "vitest";
import { encodePlanQuery, decodePlanQuery } from "./planQuery";

describe("planQuery", () => {
  it("round-trips start, end and result index", () => {
    const start = { label: "通菜街, 旺角警署外 - 車站", location: { lat: 22.318, lng: 114.17 } };
    const end = { label: "民光街中環五號碼頭 - 車站", location: { lat: 22.2875, lng: 114.158 } };
    const q = encodePlanQuery(start, end, 2);
    const d = decodePlanQuery(q);
    expect(d.start).toEqual(start);
    expect(d.end).toEqual(end);
    expect(d.idx).toBe(2);
  });
  it("handles missing start and empty query", () => {
    const end = { label: "中環", location: { lat: 22.28, lng: 114.16 } };
    const d = decodePlanQuery(encodePlanQuery(null, end));
    expect(d.start).toBeNull();
    expect(d.end).toEqual(end);
    expect(d.idx).toBe(0);
    expect(encodePlanQuery(null, null)).toBe("");
    expect(decodePlanQuery("")).toEqual({ start: null, end: null, idx: 0 });
  });
});
