import type { EtaDb, RouteList, RouteListEntry, StopList } from "hk-bus-eta";
import { getDistance } from "./utils";
import { isHoliday, isRouteAvaliable } from "./timetable";

export function findReverseRouteId(opts: {
  routeId: string;
  routeList: RouteList;
  stopList: StopList;
  holidays: string[];
  serviceDayMap: EtaDb["serviceDayMap"];
}): string | null {
  const { routeId, routeList, stopList, holidays, serviceDayMap } = opts;
  const entry = routeList[routeId];
  if (!entry) return null;
  const { route, co, gtfsId, stops } = entry;
  const isTodayHoliday = isHoliday(holidays, new Date());
  const candidates = Object.entries(routeList)
    .filter(([key, r]) => {
      if (key === routeId) return false;
      if (co[0] === "gmb" && gtfsId && gtfsId !== r.gtfsId) return false;
      if (r.route !== route) return false;
      if (JSON.stringify(r.co) !== JSON.stringify(co)) return false;
      return (Object.values(r.stops)[0] || []).length > 0;
    })
    .sort(([, a], [, b]) => {
      const aAval = isRouteAvaliable(a.route, a.freq, isTodayHoliday, serviceDayMap);
      const bAval = isRouteAvaliable(b.route, b.freq, isTodayHoliday, serviceDayMap);
      if (aAval === bAval) {
        const refStops = Object.values(stops)[0];
        const refOrig = stopList[refStops[0]];
        const refDest = stopList[refStops.slice(-1)[0]];
        const aStops = Object.values(a.stops)[0];
        const bStops = Object.values(b.stops)[0];
        const aOrig = stopList[aStops[0]];
        const aDest = stopList[aStops.slice(-1)[0]];
        const bOrig = stopList[bStops[0]];
        const bDest = stopList[bStops.slice(-1)[0]];
        if (!refOrig || !refDest || !aOrig || !aDest || !bOrig || !bDest) return 0;
        const aDist =
          getDistance(aOrig.location, refDest.location) +
          getDistance(refOrig.location, aDest.location);
        const bDist =
          getDistance(bOrig.location, refDest.location) +
          getDistance(refOrig.location, bDest.location);
        return aDist - bDist;
      }
      return aAval ? -1 : 1;
    });
  return candidates[0]?.[0] ?? null;
}

export function nearestStopSeq(
  reverseId: string,
  stopId: string,
  routeList: RouteList,
  stopList: StopList
): number {
  const reverse = routeList[reverseId];
  if (!reverse) return 0;
  const stops = Object.values(reverse.stops)[0] || [];
  const ref = stopList[stopId]?.location;
  if (!ref) return 0;
  let best = 0;
  let bestDist = Infinity;
  stops.forEach((id, i) => {
    const loc = stopList[id]?.location;
    if (!loc) return;
    const d = getDistance(loc, ref);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
}
