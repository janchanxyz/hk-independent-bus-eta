import { writable, get } from "svelte/store";
import type { RouteCollection } from "../@types/types";
import { isStrings } from "../lib/utils";
import { defaultCollections, reorderCollections } from "../lib/collectionOrder";
import { DEFAULT_ROUTE_COLLECTION } from "../lib/constants";

function readArr(key: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null");
    return Array.isArray(v) && isStrings(v) ? v.filter(Boolean) : [];
  } catch {
    return [];
  }
}

function readCollections(): RouteCollection[] {
  try {
    const v = JSON.parse(localStorage.getItem("collections") ?? "null");
    return Array.isArray(v) && v.length ? v : defaultCollections();
  } catch {
    return defaultCollections();
  }
}

export const savedStops = writable<string[]>(readArr("savedStops"));
export const savedEtas = writable<string[]>(readArr("savedEtas"));
export const collections = writable<RouteCollection[]>(readCollections());
export const collectionDrawerRoute = writable<string | null>(null);
export const collectionIdx = writable<number | null>(null);

savedStops.subscribe((v) => localStorage.setItem("savedStops", JSON.stringify(v)));
savedEtas.subscribe((v) => localStorage.setItem("savedEtas", JSON.stringify(v)));
collections.subscribe((v) =>
  localStorage.setItem("collections", JSON.stringify(v))
);

export function updateSavedEtas(key: string) {
  savedEtas.update((list) =>
    list.includes(key) ? list.filter((x) => x !== key) : [...list, key]
  );
}

export function updateSavedStops(key: string) {
  savedStops.update((list) =>
    list.includes(key) ? list.filter((x) => x !== key) : [...list, key]
  );
}

export function setSavedEtas(list: string[]) {
  savedEtas.set(list);
}

export function setCollections(list: RouteCollection[]) {
  collections.set(list);
}

export function reorderCollectionList(from: number, to: number) {
  collections.update((list) => reorderCollections(list, from, to));
}

export function reorderSavedEtas(from: number, to: number) {
  savedEtas.update((list) => {
    if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
      return list;
    }
    const next = list.slice();
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
  });
}

export function addNewCollection() {
  collections.update((c) => [
    ...c,
    {
      ...DEFAULT_ROUTE_COLLECTION,
      name: "New Collection",
      list: [],
      schedules: DEFAULT_ROUTE_COLLECTION.schedules.map((s) => ({ ...s })),
    },
  ]);
}

export function removeCollection(idx: number) {
  collections.update((c) => c.filter((_, i) => i !== idx));
}

export function toggleCollectionEta(eta: string, idx: number) {
  collections.update((c) =>
    c.map((col, i) => {
      if (i !== idx) return col;
      const list = col.list.includes(eta)
        ? col.list.filter((x) => x !== eta)
        : [...col.list, eta];
      return { ...col, list };
    })
  );
}

export function updateCollectionName(idx: number, name: string) {
  collections.update((c) =>
    c.map((col, i) => (i === idx ? { ...col, name } : col))
  );
}
