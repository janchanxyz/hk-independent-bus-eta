import { describe, it, expect, beforeEach } from "vitest";
import {
  estimatePlanMinutes,
  fallbackLegMinutes,
  formatPlanMinutes,
  clearJourneyCache,
  estimatePlan,
  walkMinutesForDistance,
  walkMinutesForPlan,
  headwayMinutes,
  waitMinutesForRoute,
  FALLBACK_HEADWAY_MINUTES,
  RIDE_TIME_FACTOR,
  BOARDING_MINUTES,
  WAIT_HEADWAY_FACTOR,
  WALK_SPEED_KMH,
  WALK_DETOUR_FACTOR,
} from "./journeyEstimate";

const stopList: any = {
  a: { location: { lat: 22.30, lng: 114.17 }, name: { zh: "a", en: "a" } },
  b: { location: { lat: 22.31, lng: 114.17 }, name: { zh: "b", en: "b" } },
  c: { location: { lat: 22.32, lng: 114.17 }, name: { zh: "c", en: "c" } },
  d: { location: { lat: 22.34, lng: 114.17 }, name: { zh: "d", en: "d" } },
};
const routeList: any = {
  R1: { route: "1", co: ["kmb"], stops: { kmb: ["a", "b", "c", "d"] }, jt: "40" },
  R2: { route: "2", co: ["kmb"], stops: { kmb: ["b", "c"] }, jt: null },
};

beforeEach(() => clearJourneyCache());

describe("journeyEstimate", () => {
  it("pads fetched stop-to-stop journey time and adds boarding", async () => {
    const fetcher = async ({ startSeq, endSeq }: any) => (endSeq - startSeq) * 3;
    const m = await estimatePlanMinutes([{ routeId: "R1", on: 0, off: 3 }], routeList, stopList, [], fetcher);
    // raw ride 9 → *1.3 = 11.7; jt share for 0→3 is full 40, so max(11.7, 40) = 40
    // + boarding 1.5 + fallback wait
    const wait = FALLBACK_HEADWAY_MINUTES * WAIT_HEADWAY_FACTOR;
    expect(m).toBeCloseTo(40 + BOARDING_MINUTES + wait, 5);
  });
  it("uses padded fetch when it exceeds the jt share", async () => {
    // jt 40 over 3 segments; on 0 off 1 is ~1/3 by distance (equal spacing) → ~13.3 jt
    const fetcher = async () => 20; // 20 * 1.3 = 26 > jt share
    const m = await estimatePlanMinutes([{ routeId: "R1", on: 0, off: 1 }], routeList, stopList, [], fetcher);
    const wait = FALLBACK_HEADWAY_MINUTES * WAIT_HEADWAY_FACTOR;
    expect(m).toBeCloseTo(20 * RIDE_TIME_FACTOR + BOARDING_MINUTES + wait, 5);
  });
  it("replaces the fixed transfer allowance with computed walking and waiting", async () => {
    const fetcher = async () => 10;
    const m = await estimatePlanMinutes(
      [{ routeId: "R1", on: 0, off: 1 }, { routeId: "R2", on: 0, off: 1 }],
      routeList, stopList, [], fetcher
    );
    // R1: max(10*1.3, jt~13.3) ≈ 13.3; R2: no jt → 10*1.3 = 13; boarding ×2; wait ×2; walk b→b = 0
    const r1 = Math.max(10 * RIDE_TIME_FACTOR, fallbackLegMinutes(routeList.R1, stopList, 0, 1)!);
    const r2 = 10 * RIDE_TIME_FACTOR;
    const wait = 2 * (FALLBACK_HEADWAY_MINUTES * WAIT_HEADWAY_FACTOR);
    expect(m).toBeCloseTo(r1 + r2 + 2 * BOARDING_MINUTES + wait, 5);
  });
  it("falls back to published jt scaled by distance when fetch fails", async () => {
    const fetcher = async () => { throw new Error("offline"); };
    const m = await estimatePlanMinutes([{ routeId: "R1", on: 0, off: 2 }], routeList, stopList, [], fetcher);
    // a->c is half of a->d distance → jt 20, then *1.1 schedule pad
    const wait = FALLBACK_HEADWAY_MINUTES * WAIT_HEADWAY_FACTOR;
    expect(m).toBeCloseTo(20 * 1.1 + BOARDING_MINUTES + wait, 0);
  });
  it("returns null when no estimate is possible", async () => {
    const fetcher = async () => { throw new Error("offline"); };
    const m = await estimatePlanMinutes([{ routeId: "R2", on: 0, off: 1 }], routeList, stopList, [], fetcher);
    expect(m).toBeNull();
    expect(fallbackLegMinutes(routeList.R1, stopList, 2, 1)).toBeNull();
  });
  it("formats in HK Chinese and English", () => {
    expect(formatPlanMinutes(23.4, "zh")).toBe("約 23 分鐘");
    expect(formatPlanMinutes(23.4, "en")).toBe("about 23 min");
    expect(formatPlanMinutes(null, "zh")).toBe("");
  });
});

const serviceDayMap: any = {
  WD: ["0", "1", "1", "1", "1", "1", "0"],
  SUN: ["1", "0", "0", "0", "0", "0", "1"],
};
// Thursday 2026-12-17, 13:00 HK (05:00 UTC)
const thuNoon = new Date("2026-12-17T05:00:00Z");
// Sunday 2026-12-20, 13:00 HK
const sunNoon = new Date("2026-12-20T05:00:00Z");

const freqRoutes: any = {
  F1: {
    route: "F1", co: ["kmb"], jt: "30", stops: { kmb: ["a", "b", "c", "d"] },
    freq: {
      WD: { "0600": ["1200", "600"], "1200": ["1800", "1200"] }, // 10 then 20 min
      SUN: { "0600": ["1800", "1800"] }, // 30 min
    },
  },
  S1: {
    route: "S1", co: ["ctb"], jt: "30", stops: { kmb: ["a", "b"], ctb: ["a", "b", "c"] },
    freq: { WD: { "1200": null, "1240": null, "1320": null, "1400": null } }, // 40-min gaps
  },
  T1: { route: "T1", co: ["kmb"], jt: "10", stops: { kmb: ["c", "d"] }, freq: null },
  N1: { route: "N1", co: ["mtr"], jt: "30", stops: { mtr: ["b", "c", "d"] }, freq: null },
};

describe("walking estimate", () => {
  it("uses 4.0 km/h and a 1.45 detour factor", () => {
    // 800 m straight → 1160 m on streets → 17.4 min at 66.67 m/min
    expect(WALK_SPEED_KMH).toBe(4.0);
    expect(WALK_DETOUR_FACTOR).toBe(1.45);
    expect(walkMinutesForDistance(800)).toBeCloseTo(17.4, 5);
    expect(walkMinutesForDistance(0)).toBe(0);
  });
  it("walks start -> first stop, transfer, last stop -> destination", () => {
    // ~0.001 deg lat ~ 111 m
    const start = { lat: 22.299, lng: 114.17 }; // ~111 m south of a
    const end = { lat: 22.341, lng: 114.17 }; // ~111 m north of d
    const segs = walkMinutesForPlan([{ routeId: "R1", on: 0, off: 3 }], routeList, stopList, start, end);
    expect(segs).toBeCloseTo(2 * walkMinutesForDistance(111.19), 1);
    // transfer: R1 a->b, then T1 from c → walk b -> c ~1.1 km
    const t = walkMinutesForPlan(
      [{ routeId: "R1", on: 0, off: 1 }, { routeId: "T1", on: 0, off: 1 }],
      { ...routeList, ...freqRoutes }, stopList, null, null
    );
    expect(t).toBeCloseTo(walkMinutesForDistance(1111.9), 0);
  });
});

describe("waiting estimate", () => {
  it("uses WAIT_HEADWAY_FACTOR × headway for the current HK day and time", () => {
    expect(headwayMinutes(freqRoutes.F1, serviceDayMap, [], thuNoon)).toBe(20);
    expect(waitMinutesForRoute(freqRoutes.F1, serviceDayMap, [], thuNoon)).toBe(20 * WAIT_HEADWAY_FACTOR);
    // morning period: 10-min headway
    expect(waitMinutesForRoute(freqRoutes.F1, serviceDayMap, [], new Date("2026-12-17T00:00:00Z"))).toBe(10 * WAIT_HEADWAY_FACTOR);
  });
  it("uses the Sunday/holiday schedule on Sundays and holidays", () => {
    expect(waitMinutesForRoute(freqRoutes.F1, serviceDayMap, [], sunNoon)).toBe(30 * WAIT_HEADWAY_FACTOR);
    expect(waitMinutesForRoute(freqRoutes.F1, serviceDayMap, ["20261217"], thuNoon)).toBe(30 * WAIT_HEADWAY_FACTOR);
  });
  it("treats fixed departure times as the gap between departures", () => {
    expect(headwayMinutes(freqRoutes.S1, serviceDayMap, [], thuNoon)).toBe(40);
    expect(waitMinutesForRoute(freqRoutes.S1, serviceDayMap, [], thuNoon)).toBe(40 * WAIT_HEADWAY_FACTOR);
  });
  it("falls back to FALLBACK_HEADWAY without frequency", () => {
    expect(headwayMinutes(freqRoutes.N1, serviceDayMap, [], thuNoon)).toBeNull();
    expect(waitMinutesForRoute(freqRoutes.N1, serviceDayMap, [], thuNoon)).toBe(
      FALLBACK_HEADWAY_MINUTES * WAIT_HEADWAY_FACTOR
    );
  });
});

describe("combined total", () => {
  it("total = padded ride + boarding + walking + waiting", async () => {
    const fetcher = async () => 12;
    const start = { lat: 22.299, lng: 114.17 };
    const end = { lat: 22.341, lng: 114.17 };
    const est = await estimatePlan(
      [{ routeId: "F1", on: 0, off: 3 }],
      freqRoutes, stopList, [],
      { start, end, serviceDayMap, now: thuNoon },
      fetcher
    );
    expect(est).not.toBeNull();
    // F1 jt 30 full route; 12*1.3=15.6 < 30 → ride uses 30 + boarding
    expect(est!.ride).toBeCloseTo(30 + BOARDING_MINUTES, 5);
    expect(est!.walk).toBeCloseTo(2 * walkMinutesForDistance(111.19), 1);
    expect(est!.wait).toBe(20 * WAIT_HEADWAY_FACTOR);
    expect(est!.total).toBeCloseTo(est!.ride + est!.walk + est!.wait, 6);
    const m = await estimatePlanMinutes(
      [{ routeId: "F1", on: 0, off: 3 }], freqRoutes, stopList, [], fetcher,
      { start, end, serviceDayMap, now: thuNoon }
    );
    expect(m).toBeCloseTo(est!.total, 6);
  });
  it("counts waiting for each bus and walking at the transfer", async () => {
    const fetcher = async () => 10;
    const est = await estimatePlan(
      [{ routeId: "F1", on: 0, off: 1 }, { routeId: "T1", on: 0, off: 1 }],
      freqRoutes, stopList, [],
      { serviceDayMap, now: thuNoon },
      fetcher
    );
    // F1: max(13, jt share ~10) = 13; T1: max(13, 10) = 13; boarding ×2
    // wait: F1 12 + T1 fallback; walk b -> c
    const f1 = Math.max(10 * RIDE_TIME_FACTOR, fallbackLegMinutes(freqRoutes.F1, stopList, 0, 1)!);
    const t1 = Math.max(10 * RIDE_TIME_FACTOR, fallbackLegMinutes(freqRoutes.T1, stopList, 0, 1)!);
    expect(est!.wait).toBeCloseTo(20 * WAIT_HEADWAY_FACTOR + FALLBACK_HEADWAY_MINUTES * WAIT_HEADWAY_FACTOR, 5);
    expect(est!.walk).toBeCloseTo(walkMinutesForDistance(1111.9), 0);
    expect(est!.ride).toBeCloseTo(f1 + t1 + 2 * BOARDING_MINUTES, 5);
    expect(est!.total).toBeCloseTo(est!.ride + est!.walk + est!.wait, 5);
  });
});

describe("905-like corridor padding", () => {
  it("raises a ~31.5 min historical ride toward Maps-like territory", async () => {
    // Approximate the live 通菜街→五號碼頭 905 leg: historical ~31.5, jt share ~32.7
    const stops905: any = {
      s0: { location: { lat: 22.32589, lng: 114.16813 }, name: { zh: "太子", en: "PE" } },
      s1: { location: { lat: 22.30, lng: 114.16 }, name: { zh: "mid", en: "mid" } },
      s2: { location: { lat: 22.28702, lng: 114.15524 }, name: { zh: "海港", en: "HB" } },
    };
    // Place mid so on→off distance ≈ full route for simple jt share ≈ jt
    const routes: any = {
      "905": {
        route: "905", co: ["kmb"], jt: "33",
        stops: { kmb: ["s0", "s1", "s2"] },
        freq: { WD: { "0915": ["1315", "1200"] } },
      },
    };
    const start = { lat: 22.32467, lng: 114.16939 };
    const end = { lat: 22.28764, lng: 114.15937 };
    const fetcher = async () => 31.5;
    const est = await estimatePlan(
      [{ routeId: "905", on: 0, off: 2 }],
      routes, stops905, [],
      { start, end, serviceDayMap, now: thuNoon },
      fetcher
    );
    expect(est).not.toBeNull();
    // max(31.5*1.3, jt≈33) = max(40.95, ~33) = 40.95 + boarding
    expect(est!.ride).toBeGreaterThanOrEqual(40);
    expect(est!.walk).toBeGreaterThan(10); // slower walk than the old ~10 min
    expect(est!.wait).toBe(20 * WAIT_HEADWAY_FACTOR);
    expect(est!.total).toBeGreaterThan(60);
    expect(Math.round(est!.total)).toBeGreaterThanOrEqual(65);
  });
});


describe("joint company stop lists", () => {
  it("fetches with the co[0] stop list, not Object.values(stops)[0]", async () => {
    // CTB listed first with different IDs — the bug that made 905 use jt only.
    const jointStops: any = {
      k1: { location: { lat: 22.32, lng: 114.17 }, name: { zh: "k1", en: "k1" } },
      k2: { location: { lat: 22.31, lng: 114.17 }, name: { zh: "k2", en: "k2" } },
      k3: { location: { lat: 22.30, lng: 114.17 }, name: { zh: "k3", en: "k3" } },
      c1: { location: { lat: 22.32, lng: 114.17 }, name: { zh: "c1", en: "c1" } },
      c2: { location: { lat: 22.31, lng: 114.17 }, name: { zh: "c2", en: "c2" } },
      c3: { location: { lat: 22.30, lng: 114.17 }, name: { zh: "c3", en: "c3" } },
    };
    const jointRoutes: any = {
      J1: {
        route: "905",
        co: ["kmb", "ctb"],
        jt: "60",
        stops: { ctb: ["c1", "c2", "c3"], kmb: ["k1", "k2", "k3"] },
      },
    };
    let seen: any = null;
    const fetcher = async (args: any) => {
      seen = args;
      return 31.5;
    };
    const est = await estimatePlan(
      [{ routeId: "J1", on: 0, off: 2 }],
      jointRoutes, jointStops, [],
      {},
      fetcher
    );
    expect(seen).not.toBeNull();
    expect(Object.keys(seen.route.stops)).toEqual(["kmb"]);
    expect(seen.route.stops.kmb).toEqual(["k1", "k2", "k3"]);
    expect(seen.startSeq).toBe(0);
    expect(seen.endSeq).toBe(2);
    // 31.5*1.3=40.95 > jt share (full route) 60? equal spacing 0→2 is full → jt 60
    expect(est!.ride).toBeCloseTo(60 + BOARDING_MINUTES, 5);
  });
});
