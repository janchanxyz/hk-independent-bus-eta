import { writable, derived, get } from "svelte/store";
import type { Location as GeoLocation } from "hk-bus-eta";
import type { BusSortOrder, EtaFormat, NumPadOrder } from "../data";
import { DEFAULT_GEOLOCATION, DEFAULT_SEARCH_RANGE, vibrate as doVibrate } from "../lib/utils";
import { nextEtaFormat } from "../lib/etaFormat";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const searchRoute = writable<string>(localStorage.getItem("searchRoute") || "");
export const selectedRoute = writable<string>("");
export const geoPermission = writable<string | null>(
  localStorage.getItem("geoPermission")
);
export const geolocation = writable<GeoLocation>(
  readJson("geolocation", DEFAULT_GEOLOCATION)
);
export const manualGeolocation = writable<GeoLocation | null>(null);
export const routeSearchHistory = writable<string[]>(
  readJson("routeSearchHistory", [])
);
export const isRouteFilter = writable<boolean>(
  readJson("isRouteFilter", false)
);
export const busSortOrder = writable<BusSortOrder>(
  readJson("busSortOrder", "KMB first")
);
export const numPadOrder = writable<NumPadOrder>(
  readJson("numPadOrder", "123456789c0b")
);
export const etaFormat = writable<EtaFormat>(readJson("etaFormat", "diff"));
export const energyMode = writable<boolean>(readJson("energyMode", false));
export const platformMode = writable<boolean>(readJson("platformMode", true));
export const vibrateDuration = writable<number>(
  readJson("vibrateDuration", 0)
);
export const analytics = writable<boolean>(readJson("analytics", true));
export const refreshInterval = writable<number>(
  readJson("refreshInterval", 30000)
);
export const annotateScheduled = writable<boolean>(
  readJson("annotateScheduled", true)
);
export const isRecentSearchShown = writable<boolean>(
  readJson("isRecentSearchShown", true)
);
export const searchRange = writable<number>(
  readJson("searchRange", DEFAULT_SEARCH_RANGE)
);
export const isSearching = writable(false);
export const isVisible = writable(true);

function persist<T>(store: { subscribe: (fn: (v: T) => void) => void }, key: string) {
  store.subscribe((v: T) => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
      /* ignore */
    }
  });
}

persist(routeSearchHistory, "routeSearchHistory");
persist(isRouteFilter, "isRouteFilter");
persist(busSortOrder, "busSortOrder");
persist(numPadOrder, "numPadOrder");
persist(etaFormat, "etaFormat");
persist(energyMode, "energyMode");
persist(platformMode, "platformMode");
persist(vibrateDuration, "vibrateDuration");
persist(analytics, "analytics");
persist(refreshInterval, "refreshInterval");
persist(annotateScheduled, "annotateScheduled");
persist(isRecentSearchShown, "isRecentSearchShown");
persist(searchRange, "searchRange");
persist(geolocation, "geolocation");
searchRoute.subscribe((v) => localStorage.setItem("searchRoute", v));

export function setSearchRoute(v: string) {
  searchRoute.set(v);
}

export function updateGeolocation(loc: GeoLocation) {
  geolocation.set(loc);
}

export function toggleEtaFormat() {
  etaFormat.update(nextEtaFormat);
}

export function addRouteSearchHistory(routeId: string) {
  routeSearchHistory.update((hist) => {
    return [routeId, ...hist.filter((x) => x !== routeId)].slice(0, 40);
  });
}

let geoWatchId: number | null = null;

function applyGps(pos: GeolocationPosition) {
  geoPermission.set("granted");
  geolocation.set({ lat: pos.coords.latitude, lng: pos.coords.longitude });
  localStorage.setItem("geoPermission", "granted");
}

function onGpsError(err: GeolocationPositionError) {
  // A timeout or a temporary failure is not a refusal. Keep the last fix and
  // leave the watcher running so a later GPS reading can still arrive.
  if (err.code === err.PERMISSION_DENIED) {
    geoPermission.set("denied");
    localStorage.setItem("geoPermission", "denied");
    if (geoWatchId != null) {
      navigator.geolocation.clearWatch(geoWatchId);
      geoWatchId = null;
    }
  }
}

/** Ask the phone for GPS and keep the nearby list on the live position. */
export function requestGeolocation() {
  if (!navigator.geolocation) {
    geoPermission.set("denied");
    return;
  }
  geoPermission.set("opening");
  const opts: PositionOptions = {
    enableHighAccuracy: true,
    maximumAge: 0,
    timeout: 20000,
  };
  navigator.geolocation.getCurrentPosition(applyGps, onGpsError, opts);
  if (geoWatchId != null) navigator.geolocation.clearWatch(geoWatchId);
  geoWatchId = navigator.geolocation.watchPosition(applyGps, onGpsError, {
    enableHighAccuracy: true,
    maximumAge: 5000,
    timeout: 20000,
  });
}

export function buzz() {
  doVibrate(get(vibrateDuration));
}

export const effectiveLocation = derived(
  [geolocation, manualGeolocation],
  ([$geo, $manual]) => $manual || $geo || DEFAULT_GEOLOCATION
);


export function updateSearchRouteByButton(key: string) {
  searchRoute.update((prev) => {
    if (key === "b") return prev.slice(0, -1);
    if (key === "c") return "";
    return prev + key;
  });
}
