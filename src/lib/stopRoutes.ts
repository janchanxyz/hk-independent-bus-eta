import type { Company, EtaDb, RouteList, StopList, StopMap } from "hk-bus-eta";
import { isRouteAvaliable } from "./timetable";
import { fetchEtas } from "hk-bus-eta";
import type { Eta } from "hk-bus-eta";

export function getDialogStops(
  co: Company[],
  stops: Record<string, string[]>,
  stopMap: StopMap | Record<string, Array<[Company, string]>> | undefined,
  idx: number
): Array<[Company, string]> {
  for (let i = 0; i < co.length; ++i) {
    if (co[i] in stops) {
      const stopId = stops[co[i]][idx];
      const extras = (stopMap?.[stopId] as Array<[Company, string]> | undefined) ?? [];
      return [[co[i], stopId], ...extras];
    }
  }
  return [];
}

export function routesAtStopKeys(
  stopKeys: Array<[Company, string]>,
  routeList: RouteList,
  opts?: {
    isRouteFilter?: boolean;
    isTodayHoliday?: boolean;
    serviceDayMap?: EtaDb["serviceDayMap"];
  }
): Array<[string, number]> {
  const { isRouteFilter, isTodayHoliday, serviceDayMap } = opts || {};
  const acc: Array<[string, number]> = [];
  for (const [routeId, entry] of Object.entries(routeList)) {
    if (
      isRouteFilter &&
      serviceDayMap &&
      !isRouteAvaliable(routeId, entry.freq, !!isTodayHoliday, serviceDayMap)
    ) {
      continue;
    }
    for (const [co, stopId] of stopKeys) {
      (entry.stops?.[co] || []).forEach((_stopId, seq) => {
        if (_stopId === stopId) acc.push([routeId, seq]);
      });
    }
  }
  return [...new Set(acc.map((v) => v.join("|")))].map((v) => {
    const [id, seq] = v.split("|");
    return [id, parseInt(seq, 10)] as [string, number];
  });
}

export async function fetchStopEtas(opts: {
  stopKeys: Array<[Company, string]>;
  routeList: RouteList;
  stopList: StopList;
  holidays: EtaDb["holidays"];
  serviceDayMap: EtaDb["serviceDayMap"];
  language: string;
  isRouteFilter?: boolean;
  isTodayHoliday?: boolean;
}): Promise<Array<[string, Eta[]]>> {
  const routeKeys = routesAtStopKeys(opts.stopKeys, opts.routeList, {
    isRouteFilter: opts.isRouteFilter,
    isTodayHoliday: opts.isTodayHoliday,
    serviceDayMap: opts.serviceDayMap,
  });
  const etas = await Promise.all(
    routeKeys.map(([id, seq]) =>
      fetchEtas({
        ...opts.routeList[id],
        seq,
        stopList: opts.stopList,
        language: opts.language,
        holidays: opts.holidays,
        serviceDayMap: opts.serviceDayMap,
      } as any).catch(() => [] as Eta[])
    )
  );
  return etas.map((e, idx) => [routeKeys[idx].join("/"), e] as [string, Eta[]]);
}
