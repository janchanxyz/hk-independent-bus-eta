import { describe, expect, it } from "vitest";
import {
  isMatchServiceId,
  isCurrentTimeslot,
  buildFreqGroups,
  ServiceMaps,
} from "./timetableSchedule";

describe("isMatchServiceId", () => {
  it("matches weekdays for service 31", () => {
    // Monday = 1
    expect(isMatchServiceId("31", false, 1)).toBe(true);
    expect(isMatchServiceId("31", false, 0)).toBe(false);
  });

  it("treats holiday as Sunday bit for weekend services", () => {
    expect(isMatchServiceId("320", true, 3)).toBe(true);
    expect(isMatchServiceId("320", false, 3)).toBe(false);
  });

  it("covers all ServiceMaps keys", () => {
    expect(Object.keys(ServiceMaps).length).toBeGreaterThan(10);
  });
});

describe("isCurrentTimeslot", () => {
  it("highlights when now is inside the window", () => {
    const now = new Date("2026-12-15T10:30:00"); // Monday
    expect(isCurrentTimeslot("0900", ["1200", "900"], "31", false, now)).toBe(true);
    expect(isCurrentTimeslot("1300", ["1400", "900"], "31", false, now)).toBe(false);
  });
});

describe("buildFreqGroups", () => {
  it("builds labelled groups with highlight", () => {
    const now = new Date("2026-12-15T10:30:00");
    const groups = buildFreqGroups(
      {
        "31": { "0900": ["1200", "900"], "1300": ["1800", "600"] },
      },
      false,
      now
    );
    expect(groups).toHaveLength(1);
    expect(groups[0].labelKey).toBe("星期一至五");
    expect(groups[0].slots[0].highlight).toBe(true);
    expect(groups[0].slots[0].intervalMin).toBe(15);
  });

  it("returns empty for null freq", () => {
    expect(buildFreqGroups(null, false)).toEqual([]);
  });
});
