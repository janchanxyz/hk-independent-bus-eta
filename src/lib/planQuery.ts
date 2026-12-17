import type { Address } from "./geocode";

/** Serialise the 規劃 start/end (and expanded result index) into a query string
 * so the searched result list can be restored when navigating back from 詳情. */
export function encodePlanQuery(
  start: Address | null,
  end: Address | null,
  idx = 0
): string {
  const p = new URLSearchParams();
  if (start?.location) {
    p.set("slat", String(start.location.lat));
    p.set("slng", String(start.location.lng));
    p.set("sl", start.label ?? "");
  }
  if (end?.location) {
    p.set("elat", String(end.location.lat));
    p.set("elng", String(end.location.lng));
    p.set("el", end.label ?? "");
  }
  if (idx > 0) p.set("ri", String(idx));
  const s = p.toString();
  return s ? "?" + s : "";
}

function readAddr(p: URLSearchParams, prefix: "s" | "e"): Address | null {
  if (!p.has(prefix + "lat") || !p.has(prefix + "lng")) return null;
  const lat = Number(p.get(prefix + "lat"));
  const lng = Number(p.get(prefix + "lng"));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { label: p.get(prefix + "l") ?? "", location: { lat, lng } };
}

export function decodePlanQuery(search: string): {
  start: Address | null;
  end: Address | null;
  idx: number;
} {
  const p = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search
  );
  const idx = Math.max(0, parseInt(p.get("ri") || "0", 10) || 0);
  return { start: readAddr(p, "s"), end: readAddr(p, "e"), idx };
}

export const PLAN_RETURN_KEY = "planReturn";
