import { describe, it, expect, beforeEach } from "vitest";
import { get } from "svelte/store";
import { checkIns, addCheckin, isRemind, lastCheckIn } from "./emotion";

describe("emotion store", () => {
  beforeEach(() => {
    localStorage.clear();
    checkIns.set([]);
  });

  it("adds check-in and persists", () => {
    addCheckin({
      happiness: "😊",
      moodScene: "Work",
      gratitudeObj: "Friend",
      ts: Date.now(),
    });
    expect(get(checkIns)).toHaveLength(1);
    expect(get(lastCheckIn)?.happiness).toBe("😊");
    expect(JSON.parse(localStorage.getItem("emotion-checkins") || "[]")).toHaveLength(1);
  });

  it("isRemind false after recent check-in", () => {
    addCheckin({ happiness: "🙂", moodScene: "Rest", gratitudeObj: "Self", ts: Date.now() });
    expect(get(isRemind)).toBe(false);
  });

  it("isRemind true when last check-in older than 16h", () => {
    addCheckin({
      happiness: "😐",
      moodScene: "Work",
      gratitudeObj: "Self",
      ts: Date.now() - 17 * 60 * 60 * 1000,
    });
    expect(get(isRemind)).toBe(true);
  });
});
