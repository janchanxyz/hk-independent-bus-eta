import type { RouteList } from "hk-bus-eta";
import type { BoardTabType } from "../@types/types";
import { TRANSPORT_SEARCH_OPTIONS } from "./constants";

export function getPossibleChars(
  routeList: RouteList,
  searchRoute: string,
  boardTab: BoardTabType
): string[] {
  const companies = new Set(TRANSPORT_SEARCH_OPTIONS[boardTab] || TRANSPORT_SEARCH_OPTIONS.all);
  const prefix = (searchRoute || "").toUpperCase();
  const chars = new Set<string>();
  for (const [, entry] of Object.entries(routeList)) {
    if (!(entry.co || []).some((c) => companies.has(c))) continue;
    const route = (entry.route || "").toUpperCase();
    if (!route.startsWith(prefix)) continue;
    const next = route.slice(prefix.length, prefix.length + 1);
    if (next) chars.add(next);
  }
  return [...chars];
}
