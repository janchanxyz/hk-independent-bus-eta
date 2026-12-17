import { fetchEtas as fetchEtasApi } from "hk-bus-eta";
import type { Eta, RouteListEntry } from "hk-bus-eta";
import type { DatabaseType } from "../stores/db";

export async function fetchRouteStopEtas(opts: {
  route: RouteListEntry;
  seq: number;
  routeId: string;
  db: DatabaseType;
  language?: string;
}): Promise<Eta[]> {
  try {
    const etas = await fetchEtasApi({
      ...opts.route,
      seq: opts.seq,
      routeId: opts.routeId,
      holidays: opts.db.holidays,
      serviceDayMap: opts.db.serviceDayMap,
      stopList: opts.db.stopList,
      language: opts.language || "zh",
    } as any);
    return etas || [];
  } catch {
    return [];
  }
}
