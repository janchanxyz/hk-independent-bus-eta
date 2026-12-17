import type { Location, RouteList, StopList } from "hk-bus-eta";

export type PlanLocation = { lat: number; lng: number };

export type SearchRouteLeg = {
  routeId: string;
  on: number;
  off: number;
};

export type SearchWorkerPayload = {
  routeList: RouteList;
  stopList: StopList;
  start: PlanLocation;
  end: PlanLocation;
  maxDepth: number;
};

/** Copy lat/lng into a plain object so Worker postMessage can structured-clone it.
 * Svelte 5 $state proxies (and similar) are not cloneable and throw DataCloneError. */
export function plainLocation(loc: Location | PlanLocation): PlanLocation {
  return { lat: Number(loc.lat), lng: Number(loc.lng) };
}

export function buildSearchWorkerPayload(input: {
  routeList: RouteList;
  stopList: StopList;
  start: Location | PlanLocation;
  end: Location | PlanLocation;
  maxDepth?: number;
}): SearchWorkerPayload {
  return {
    routeList: input.routeList,
    stopList: input.stopList,
    start: plainLocation(input.start),
    end: plainLocation(input.end),
    maxDepth: input.maxDepth ?? 2,
  };
}

export function mergeRouteResults(
  prev: SearchRouteLeg[][],
  incoming: SearchRouteLeg[][]
): SearchRouteLeg[][] {
  return [...prev, ...incoming].sort((a, b) => a.length - b.length);
}

export function resolvePlanStart(
  start: { location: Location } | null | undefined,
  fallback: Location | PlanLocation
): PlanLocation {
  return plainLocation(start?.location ?? fallback);
}
