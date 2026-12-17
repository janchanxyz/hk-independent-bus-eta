import type {
  Company,
  EtaDb,
  Location as GeoLocation,
  RouteList,
  StopList,
  StopListEntry,
} from "hk-bus-eta";
import type { TransportType } from "../@types/types";
import { coToType, formatHandling, getDistance } from "./utils";

export function getNearbyRouteStrings(opts: {
  geolocation: GeoLocation;
  stopList: StopList;
  routeList: RouteList;
  isRouteFilter: boolean;
  isTodayHoliday: boolean;
  serviceDayMap: EtaDb["serviceDayMap"];
  searchRange: number;
}): Partial<Record<TransportType, string>> {
  const {
    geolocation,
    stopList,
    routeList,
    isRouteFilter,
    isTodayHoliday,
    serviceDayMap,
    searchRange,
  } = opts;
  const addedList: [string, Company, string][] = [];
  const nearbyRoutes = Object.entries(stopList)
    .map((stop: [string, StopListEntry]): [string, StopListEntry, number] => [
      ...stop,
      getDistance(stop[1].location, geolocation),
    ])
    .filter((stop) => stop[2] < searchRange)
    .sort((a, b) => a[2] - b[2])
    .slice(0, 200)
    .reduce(
      (acc, [stopId]) => {
        Object.entries(routeList).forEach(([key, route]) => {
          (
            ["kmb", "lrtfeeder", "lightRail", "gmb", "ctb", "nlb"] as Company[]
          ).forEach((co) => {
            if (route.stops[co] && route.stops[co].includes(stopId)) {
              if (acc[coToType[co]] === undefined) acc[coToType[co]] = [];
              if (
                addedList.find(
                  ([_route, _co, _serviceType]) =>
                    _route == route.route &&
                    _co == co &&
                    _serviceType < route.serviceType
                ) === undefined
              ) {
                acc[coToType[co]].push(
                  key + "/" + route.stops[co].indexOf(stopId)
                );
                addedList.push([route.route, co, route.serviceType]);
              }
            }
          });
        });
        return acc;
      },
      { bus: [], mtr: [], lightRail: [], minibus: [], ferry: [] } as Record<
        TransportType,
        string[]
      >
    );

  return Object.entries(nearbyRoutes).reduce(
    (acc, [type, routes]) => {
      acc[type as TransportType] = formatHandling(
        routes,
        isTodayHoliday,
        isRouteFilter,
        routeList,
        stopList,
        serviceDayMap,
        geolocation
      );
      return acc;
    },
    {} as Record<TransportType, string>
  );
}

export function parseRouteStrings(
  routeStrings: string | undefined
): Array<{ routeId: string; seq: number }> {
  if (!routeStrings) return [];
  return routeStrings
    .split("|")
    .filter(Boolean)
    .map((s) => {
      const [routeId, seqStr] = s.split("/");
      return { routeId, seq: Number(seqStr) || 0 };
    })
    .filter((x) => x.routeId);
}
