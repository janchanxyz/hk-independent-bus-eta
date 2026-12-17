import { describe, it, expect } from "vitest";
import { isHoliday } from "./timetable";

describe("isHoliday", () => {
  it("detects holiday dates in list using local calendar date", () => {
    const d = new Date(2026, 11, 25, 12, 0, 0);
    const key =
      d.getFullYear().toString() +
      String(d.getMonth() + 1).padStart(2, "0") +
      String(d.getDate()).padStart(2, "0");
    expect(isHoliday([key, "20260101"], d)).toBe(true);
  });

  it("returns false when not in list", () => {
    const d = new Date(2026, 11, 17, 12, 0, 0);
    expect(isHoliday(["20261225"], d)).toBe(false);
  });
});
