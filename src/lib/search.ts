import type { RouteList, RouteListEntry } from "hk-bus-eta";
import { compareTwoStrings } from "string-similarity";

export function normalizeRouteQuery(q: string): string {
  return q.trim().toUpperCase().replace(/\s+/g, "");
}

export function searchRoutes(
  routeList: RouteList,
  query: string,
  lang: "zh" | "en" = "zh",
  limit = 50
): Array<{ id: string; entry: RouteListEntry; score: number }> {
  const q = normalizeRouteQuery(query);
  if (!q) return [];
  const results: Array<{ id: string; entry: RouteListEntry; score: number }> = [];
  for (const [id, entry] of Object.entries(routeList)) {
    const routeNo = (entry.route || "").toUpperCase();
    const dest = (entry.dest?.[lang] || entry.dest?.zh || "").toUpperCase();
    const orig = (entry.orig?.[lang] || entry.orig?.zh || "").toUpperCase();
    let score = 0;
    if (routeNo === q) score = 1;
    else if (routeNo.startsWith(q)) score = 0.9;
    else if (routeNo.includes(q)) score = 0.7;
    else {
      score = Math.max(
        compareTwoStrings(q, routeNo),
        compareTwoStrings(q, dest) * 0.6,
        compareTwoStrings(q, orig) * 0.5
      );
    }
    if (score >= 0.4 || routeNo.includes(q) || dest.includes(q)) {
      results.push({ id, entry, score });
    }
  }
  results.sort(
    (a, b) =>
      b.score - a.score ||
      a.entry.route.localeCompare(b.entry.route, undefined, { numeric: true })
  );
  return results.slice(0, limit);
}

export function filterRoutesByPrefix(
  routeList: RouteList,
  prefix: string
): Array<{ id: string; entry: RouteListEntry }> {
  const p = normalizeRouteQuery(prefix);
  const out: Array<{ id: string; entry: RouteListEntry }> = [];
  for (const [id, entry] of Object.entries(routeList)) {
    const routeNo = (entry.route || "").toUpperCase();
    if (!p || routeNo.startsWith(p)) out.push({ id, entry });
  }
  out.sort((a, b) =>
    a.entry.route.localeCompare(b.entry.route, undefined, { numeric: true })
  );
  return out;
}
