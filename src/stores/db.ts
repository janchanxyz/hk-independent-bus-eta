import { writable, derived } from "svelte/store";
import type { EtaDb } from "hk-bus-eta";
import { fetchDbFunc } from "../lib/db";
import { isHoliday } from "../lib/timetable";

export type DatabaseType = EtaDb & {
  schemaVersion?: string;
  versionMd5?: string;
  updateTime?: number;
};

const emptyDb = {
  holidays: [] as string[],
  routeList: {},
  stopList: {},
  stopMap: {},
  serviceDayMap: {},
  schemaVersion: "",
  versionMd5: "",
  updateTime: 0,
} as unknown as DatabaseType;

export const db = writable<DatabaseType>(emptyDb);
export const dbReady = writable(false);
export const autoRenew = writable(
  JSON.parse(localStorage.getItem("autoRenew") ?? "true")
);
export const AppTitle = "巴士到站預報 App";

export const isTodayHoliday = derived(db, ($db) =>
  isHoliday(($db.holidays as string[]) || [], new Date())
);

export async function initDb() {
  const loaded = await fetchDbFunc();
  db.set(loaded as DatabaseType);
  dbReady.set(true);
  const el = document.querySelector<HTMLElement>("#launcher-loading");
  if (el) el.style.display = "none";
  setTimeout(() => {
    try {
      const request = indexedDB.open("hkbus", 1);
      request.onupgradeneeded = (event) => {
        const idb = (event.target as IDBOpenDBRequest).result;
        if (!idb.objectStoreNames.contains("etadb")) {
          idb.createObjectStore("etadb", { keyPath: "versionMd5" });
        }
      };
      request.onsuccess = (event) => {
        const idb = (event.target as IDBOpenDBRequest).result;
        const tx = idb.transaction(["etadb"], "readwrite");
        const store = tx.objectStore("etadb");
        store.clear();
        store.put(loaded);
        idb.close();
      };
    } catch {
      /* ignore */
    }
  }, 0);
}

export async function renewDb() {
  const loaded = await fetchDbFunc(true);
  db.set(loaded as DatabaseType);
}

autoRenew.subscribe((v) =>
  localStorage.setItem("autoRenew", JSON.stringify(v))
);
