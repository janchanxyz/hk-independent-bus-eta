import type { RouteListEntry, StopList } from "hk-bus-eta";
import { fetchEstJourneyTime } from "hk-bus-eta";

export type JourneyLeg = { routeId: string; on: number; off: number };

/** @deprecated The old fixed 5-minute interchange allowance. It stood in for
 * walking between stops plus a short wait and is no longer added; transfers now
 * use the computed walking and waiting times instead. Kept for reference only. */
export const TRANSFER_MINUTES = 5;

/** Multiply fetched stop-to-stop ride minutes by this. The historical
 * time-between-stops dataset barely rises in peak hours for cross-harbour
 * corridors and omits dwell / boarding delay; hk-bus-eta only applies its
 * 1.1× margin on the TDAS fallback. 1.3× brings rides closer to traffic-aware
 * planners such as Google Maps while still using the same data source. */
export const RIDE_TIME_FACTOR = 1.3;
/** Extra minutes per bus boarded (tap card, board, find a spot). Folded into ride. */
export const BOARDING_MINUTES = 1.5;
/** Walking speed: 4.0 km/h — slower than a clear-path pace; crowds, crossings,
 * and bags are common on Hong Kong journeys. */
export const WALK_SPEED_KMH = 4.0;
/** Streets, crossings and levels are longer than a straight line. */
export const WALK_DETOUR_FACTOR = 1.45;
/** When a route has no usable frequency, assume a 12-minute headway. */
export const FALLBACK_HEADWAY_MINUTES = 12;
/** Waiting is never estimated below this (minutes). */
export const MIN_WAIT_MINUTES = 2;
/** Fraction of headway used as average wait. 0.5 is uniform-arrival theory;
 * 0.6 matches uneven headways and Maps-style pessimism. */
export const WAIT_HEADWAY_FACTOR = 0.6;

export type LatLng = { lat: number; lng: number };
export type ServiceDayMap = Record<string, readonly string[]>;

export function legStops(route: RouteListEntry | undefined): string[] {
  if (!route) return [];
  const co = route.co?.[0];
  const byCo = co ? route.stops?.[co] : undefined;
  if (byCo?.length) return byCo;
  const all = Object.values(route.stops || {}) as string[][];
  return all.sort((a, b) => b.length - a.length)[0] || [];
}

function haversine(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
) {
  const R = 6371e3;
  const p1 = (a.lat * Math.PI) / 180;
  const p2 = (b.lat * Math.PI) / 180;
  const dp = ((b.lat - a.lat) * Math.PI) / 180;
  const dl = ((b.lng - a.lng) * Math.PI) / 180;
  const h =
    Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/** Fallback when stop-to-stop time data cannot be fetched: scale the route's
 * published whole-journey time (jt, minutes) by the share of the route's
 * straight-line stop-to-stop distance covered between on and off. */
export function fallbackLegMinutes(
  route: RouteListEntry | undefined,
  stopList: StopList,
  on: number,
  off: number
): number | null {
  const jt = Number(route?.jt);
  if (!route || !Number.isFinite(jt) || jt <= 0) return null;
  const stops = legStops(route);
  if (on < 0 || off >= stops.length || on >= off) return null;
  let total = 0;
  let part = 0;
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stopList[stops[i]]?.location;
    const b = stopList[stops[i + 1]]?.location;
    if (!a || !b) continue;
    const d = haversine(a, b);
    total += d;
    if (i >= on && i < off) part += d;
  }
  if (total <= 0) {
    return (jt * (off - on)) / Math.max(stops.length - 1, 1);
  }
  return (jt * part) / total;
}

export type LegFetcher = (args: {
  route: RouteListEntry;
  stopList: StopList;
  startSeq: number;
  endSeq: number;
  holidays?: string[];
  signal?: AbortSignal | null;
}) => Promise<number>;

const cache = new Map<string, Promise<number | null>>();

export function estimateLegMinutes(
  leg: JourneyLeg,
  routeList: Record<string, RouteListEntry>,
  stopList: StopList,
  holidays: string[] = [],
  fetcher: LegFetcher = fetchEstJourneyTime as unknown as LegFetcher
): Promise<number | null> {
  const route = routeList[leg.routeId];
  if (!route) return Promise.resolve(null);
  const key = `${leg.routeId}/${leg.on}-${leg.off}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const p = (async () => {
    const stops = legStops(route);
    const fb = fallbackLegMinutes(route, stopList, leg.on, leg.off);
    if (leg.on >= 0 && leg.off < stops.length && leg.on < leg.off) {
      try {
        // fetchEstJourneyTime always reads Object.values(route.stops)[0]. Joint
        // KMB/CTB routes often list CTB first with different stop IDs, so looking
        // up our co[0] (KMB) IDs in that list fails and we never hit historical
        // times. Pass a single-company route whose list matches legStops.
        const co = route.co?.[0] || Object.keys(route.stops || {})[0] || "bus";
        const routeForFetch = { ...route, stops: { [co]: stops } };
        const m = await fetcher({
          route: routeForFetch,
          stopList,
          startSeq: leg.on,
          endSeq: leg.off,
          holidays,
        });
        if (Number.isFinite(m) && m > 0) {
          const adjusted = m * RIDE_TIME_FACTOR;
          // Never go below the published jt share — schedules already pad a bit.
          return fb != null ? Math.max(adjusted, fb) : adjusted;
        }
      } catch {
        /* fall through to jt-based estimate */
      }
    }
    // jt is schedule time; a light pad covers typical delay vs the timetable.
    return fb == null ? null : fb * 1.1;
  })();
  cache.set(key, p);
  return p;
}

export function clearJourneyCache() {
  cache.clear();
}

/** Total estimated minutes for a planned itinerary: padded ride time per leg
 * (incl. boarding) plus walking (to/from stops and between transfers) plus
 * average waiting for each bus boarded. The old fixed 5-minute transfer
 * allowance is not added. Returns null if any leg cannot be estimated. */
export async function estimatePlanMinutes(
  legs: JourneyLeg[],
  routeList: Record<string, RouteListEntry>,
  stopList: StopList,
  holidays: string[] = [],
  fetcher?: LegFetcher,
  options: PlanEstimateOptions = {}
): Promise<number | null> {
  const est = await estimatePlan(legs, routeList, stopList, holidays, options, fetcher);
  return est ? est.total : null;
}

export function formatPlanMinutes(minutes: number | null, lang: string): string {
  if (minutes == null || !Number.isFinite(minutes)) return "";
  const m = Math.max(1, Math.round(minutes));
  return lang === "en" ? `about ${m} min` : `約 ${m} 分鐘`;
}

// ---------------------------------------------------------------------------
// Walking
// ---------------------------------------------------------------------------

/** Walking minutes for a straight-line distance (metres), with detour factor. */
export function walkMinutesForDistance(metres: number): number {
  if (!Number.isFinite(metres) || metres <= 0) return 0;
  return (metres * WALK_DETOUR_FACTOR) / ((WALK_SPEED_KMH * 1000) / 60);
}

export function walkMinutesBetween(
  a: LatLng | null | undefined,
  b: LatLng | null | undefined
): number {
  if (!a || !b) return 0;
  return walkMinutesForDistance(haversine(a, b));
}

/** Stop sequence used by the map's walking lines (longest company list). */
function mapLegStops(route: RouteListEntry | undefined): string[] {
  if (!route) return [];
  const all = Object.values(route.stops || {}) as string[][];
  return all.sort((a, b) => b.length - a.length)[0] || [];
}

/** Same walking segments the 規劃 map draws: start → first boarding stop,
 * each alighting stop → next boarding stop, last alighting stop → end. */
export function walkingSegments(
  legs: JourneyLeg[],
  routeList: Record<string, RouteListEntry>,
  stopList: StopList,
  start: LatLng | null | undefined,
  end: LatLng | null | undefined
): [LatLng, LatLng][] {
  const pts: (LatLng | undefined)[] = [start ?? undefined];
  for (const leg of legs) {
    const stops = mapLegStops(routeList[leg.routeId]);
    pts.push(stopList[stops[leg.on]]?.location);
    pts.push(stopList[stops[leg.off]]?.location);
  }
  if (end) pts.push(end);
  const segs: [LatLng, LatLng][] = [];
  for (let i = 0; i < Math.floor(pts.length / 2); i++) {
    const a = pts[i * 2];
    const b = pts[i * 2 + 1];
    if (a && b) segs.push([a, b]);
  }
  return segs;
}

export function walkMinutesForPlan(
  legs: JourneyLeg[],
  routeList: Record<string, RouteListEntry>,
  stopList: StopList,
  start: LatLng | null | undefined,
  end: LatLng | null | undefined
): number {
  return walkingSegments(legs, routeList, stopList, start, end).reduce(
    (sum, [a, b]) => sum + walkMinutesBetween(a, b),
    0
  );
}

// ---------------------------------------------------------------------------
// Waiting
// ---------------------------------------------------------------------------

const hhmmToMinutes = (s: string): number =>
  parseInt(s.slice(0, 2), 10) * 60 + parseInt(s.slice(2), 10);

/** Hong Kong wall-clock parts (UTC+8) for a Date, independent of box timezone. */
export function hkClock(date: Date) {
  const hk = new Date(date.getTime() + 8 * 60 * 60 * 1000);
  const y = hk.getUTCFullYear();
  const mo = String(hk.getUTCMonth() + 1).padStart(2, "0");
  const d = String(hk.getUTCDate()).padStart(2, "0");
  return {
    ymd: `${y}${mo}${d}`,
    day: hk.getUTCDay(),
    minutes: hk.getUTCHours() * 60 + hk.getUTCMinutes(),
  };
}

type Period = { start: number; end: number; headway: number | null };

function dayPeriods(
  freq: NonNullable<RouteListEntry["freq"]>,
  serviceDayMap: ServiceDayMap | undefined,
  dayIdx: number
): Period[] {
  const out: Period[] = [];
  for (const [serviceId, times] of Object.entries(freq)) {
    const days = serviceDayMap?.[serviceId];
    // Unknown service id: assume it runs (same as isRouteAvaliable).
    if (days && days[dayIdx] !== "1") continue;
    for (const [st, v] of Object.entries(times || {})) {
      const start = hhmmToMinutes(st);
      if (!v) {
        out.push({ start, end: start, headway: null });
      } else {
        let end = hhmmToMinutes(v[0]);
        if (end < start) end += 24 * 60;
        const hw = Number(v[1]);
        out.push({
          start,
          end,
          headway: Number.isFinite(hw) && hw > 0 ? hw / 60 : null,
        });
      }
    }
  }
  return out;
}

/** Headway in minutes for a route at the given time (HK clock), or null if
 * frequency data is unusable. Scheduled (fixed-time) departures are turned
 * into the gap between consecutive departures. */
export function headwayMinutes(
  route: RouteListEntry | undefined,
  serviceDayMap: ServiceDayMap | undefined,
  holidays: string[] = [],
  now: Date = new Date()
): number | null {
  const freq = route?.freq;
  if (!freq || !Object.keys(freq).length) return null;
  const clock = hkClock(now);
  const holiday = clock.day === 0 || holidays.includes(clock.ymd);
  const dayIdx = holiday ? 0 : clock.day;
  let periods = dayPeriods(freq, serviceDayMap, dayIdx);
  if (!periods.length) {
    // Route not listed for today: use any day's periods rather than nothing.
    periods = Object.values(freq).flatMap((times) =>
      Object.entries(times || {}).map(([st, v]) => {
        const start = hhmmToMinutes(st);
        if (!v) return { start, end: start, headway: null };
        let end = hhmmToMinutes(v[0]);
        if (end < start) end += 24 * 60;
        const hw = Number(v[1]);
        return { start, end, headway: Number.isFinite(hw) && hw > 0 ? hw / 60 : null };
      })
    );
  }
  if (!periods.length) return null;

  const intervals = periods.filter((p) => p.headway != null);
  const scheduled = periods
    .filter((p) => p.headway == null)
    .map((p) => p.start)
    .sort((a, b) => a - b);

  // Check current time and current time + 24h (after-midnight overnight service).
  for (const t of [clock.minutes, clock.minutes + 24 * 60]) {
    const hit = intervals.find((p) => p.start <= t && t < p.end);
    if (hit) return hit.headway;
    if (scheduled.length) {
      const all = [...scheduled, ...scheduled.map((s) => s + 24 * 60)].sort(
        (a, b) => a - b
      );
      for (let i = 0; i < all.length - 1; i++) {
        if (all[i] <= t && t < all[i + 1]) {
          const gap = all[i + 1] - all[i];
          if (gap > 0 && gap <= 180) return gap;
        }
      }
    }
  }

  // Outside service hours: use the day's median headway (or median gap).
  const vals = intervals.map((p) => p.headway as number);
  for (let i = 0; i < scheduled.length - 1; i++) {
    const gap = scheduled[i + 1] - scheduled[i];
    if (gap > 0 && gap <= 180) vals.push(gap);
  }
  if (!vals.length) return null;
  vals.sort((a, b) => a - b);
  return vals[Math.floor(vals.length / 2)];
}

/** Average wait ≈ WAIT_HEADWAY_FACTOR × headway (fallback headway when unknown). */
export function waitMinutesForRoute(
  route: RouteListEntry | undefined,
  serviceDayMap: ServiceDayMap | undefined,
  holidays: string[] = [],
  now: Date = new Date()
): number {
  const hw = headwayMinutes(route, serviceDayMap, holidays, now);
  const headway = hw == null ? FALLBACK_HEADWAY_MINUTES : hw;
  return Math.max(MIN_WAIT_MINUTES, headway * WAIT_HEADWAY_FACTOR);
}

export type PlanEstimateOptions = {
  start?: LatLng | null;
  end?: LatLng | null;
  serviceDayMap?: ServiceDayMap;
  now?: Date;
};

export type PlanEstimate = {
  /** ride + walk + wait */
  total: number;
  ride: number;
  walk: number;
  wait: number;
};

/** Breakdown of a planned itinerary: padded ride time per leg (incl. boarding),
 * walking (start to first stop, transfers, last stop to destination) and
 * average waiting for each bus boarded. Returns null if any leg ride time
 * cannot be estimated. */
export async function estimatePlan(
  legs: JourneyLeg[],
  routeList: Record<string, RouteListEntry>,
  stopList: StopList,
  holidays: string[] = [],
  options: PlanEstimateOptions = {},
  fetcher?: LegFetcher
): Promise<PlanEstimate | null> {
  if (!legs.length) return null;
  const parts = await Promise.all(
    legs.map((l) => estimateLegMinutes(l, routeList, stopList, holidays, fetcher))
  );
  if (parts.some((p) => p == null)) return null;
  const ride =
    (parts as number[]).reduce((a, b) => a + b, 0) + legs.length * BOARDING_MINUTES;
  const walk = walkMinutesForPlan(
    legs,
    routeList,
    stopList,
    options.start,
    options.end
  );
  const now = options.now ?? new Date();
  const wait = legs.reduce(
    (sum, l) =>
      sum + waitMinutesForRoute(routeList[l.routeId], options.serviceDayMap, holidays, now),
    0
  );
  return { total: ride + walk + wait, ride, walk, wait };
}

