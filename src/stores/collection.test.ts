import { describe, it, expect, beforeEach } from "vitest";
import { get } from "svelte/store";
import {
  savedEtas,
  savedStops,
  updateSavedEtas,
  updateSavedStops,
  collections,
  addNewCollection,
  removeCollection,
  toggleCollectionEta,
} from "./collection";

describe("collection store", () => {
  beforeEach(() => {
    localStorage.clear();
    savedEtas.set([]);
    savedStops.set([]);
    collections.set([]);
  });

  it("toggles saved etas and persists", () => {
    updateSavedEtas("route/stop/0");
    expect(get(savedEtas)).toEqual(["route/stop/0"]);
    expect(JSON.parse(localStorage.getItem("savedEtas") || "[]")).toEqual([
      "route/stop/0",
    ]);
    updateSavedEtas("route/stop/0");
    expect(get(savedEtas)).toEqual([]);
  });

  it("toggles saved stops", () => {
    updateSavedStops("S1");
    expect(get(savedStops)).toContain("S1");
    updateSavedStops("S1");
    expect(get(savedStops)).not.toContain("S1");
  });

  it("adds and removes collections", () => {
    addNewCollection();
    expect(get(collections)).toHaveLength(1);
    expect(get(collections)[0].name).toBe("New Collection");
    toggleCollectionEta("r/s/0", 0);
    expect(get(collections)[0].list).toContain("r/s/0");
    removeCollection(0);
    expect(get(collections)).toHaveLength(0);
  });
});
