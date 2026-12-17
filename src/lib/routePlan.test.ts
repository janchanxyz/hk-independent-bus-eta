import { describe, expect, it } from "vitest";
import {
  buildSearchWorkerPayload,
  mergeRouteResults,
  plainLocation,
  resolvePlanStart,
} from "./routePlan";

describe("plainLocation", () => {
  it("returns a plain object with lat/lng", () => {
    const src = { lat: 22.3193, lng: 114.1694 };
    const out = plainLocation(src);
    expect(out).toEqual(src);
    expect(out).not.toBe(src);
  });

  it("strips proxy traps so structuredClone succeeds", () => {
    const proxy = new Proxy(
      { lat: 22.28, lng: 114.16 },
      {
        get(t, p, r) {
          return Reflect.get(t, p, r);
        },
      }
    );
    expect(() => structuredClone(proxy)).toThrow();
    expect(() => structuredClone(plainLocation(proxy))).not.toThrow();
    expect(structuredClone(plainLocation(proxy))).toEqual({
      lat: 22.28,
      lng: 114.16,
    });
  });
});

describe("buildSearchWorkerPayload", () => {
  it("builds a postMessage-safe payload", () => {
    const start = new Proxy(
      { lat: 22.3193, lng: 114.1694 },
      { get: (t, p, r) => Reflect.get(t, p, r) }
    );
    const end = new Proxy(
      { lat: 22.2819, lng: 114.1556 },
      { get: (t, p, r) => Reflect.get(t, p, r) }
    );
    const payload = buildSearchWorkerPayload({
      routeList: {} as any,
      stopList: {} as any,
      start,
      end,
      maxDepth: 2,
    });
    expect(() => structuredClone(payload)).not.toThrow();
    expect(payload.start).toEqual({ lat: 22.3193, lng: 114.1694 });
    expect(payload.end).toEqual({ lat: 22.2819, lng: 114.1556 });
    expect(payload.maxDepth).toBe(2);
  });
});

describe("resolvePlanStart", () => {
  it("prefers the chosen start address", () => {
    expect(
      resolvePlanStart(
        { location: { lat: 22.3, lng: 114.1 } },
        { lat: 1, lng: 2 }
      )
    ).toEqual({ lat: 22.3, lng: 114.1 });
  });

  it("falls back to the current location when start is empty", () => {
    expect(resolvePlanStart(null, { lat: 22.3, lng: 114.17 })).toEqual({
      lat: 22.3,
      lng: 114.17,
    });
  });
});

describe("mergeRouteResults", () => {
  it("appends and sorts by number of legs", () => {
    const merged = mergeRouteResults(
      [[{ routeId: "A", on: 0, off: 3 }]],
      [
        [
          { routeId: "B", on: 0, off: 1 },
          { routeId: "C", on: 2, off: 5 },
        ],
      ]
    );
    expect(merged.map((r) => r.length)).toEqual([1, 2]);
  });
});
