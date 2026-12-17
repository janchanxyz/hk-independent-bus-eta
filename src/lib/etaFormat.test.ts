import { describe, it, expect } from "vitest";
import { formatEtaDisplay, nextEtaFormat } from "./etaFormat";

describe("formatEtaDisplay", () => {
  const now = new Date("2026-12-17T12:00:00");

  it("returns dash for empty eta", () => {
    expect(formatEtaDisplay(null, "diff", now).primary).toBe("-");
    expect(formatEtaDisplay(undefined, "exact", now).primary).toBe("-");
  });

  it("formats exact time", () => {
    const r = formatEtaDisplay("2026-12-17T12:08:00", "exact", now, "zh");
    expect(r.primary).toBe("12:08");
    expect(r.secondary).toBeUndefined();
  });

  it("formats diff in Chinese", () => {
    const r = formatEtaDisplay("2026-12-17T12:08:00", "diff", now, "zh");
    expect(r.primary).toContain("8");
    expect(r.primary).toContain("分鐘");
  });

  it("formats diff in English", () => {
    const r = formatEtaDisplay("2026-12-17T12:05:00", "diff", now, "en");
    expect(r.primary).toContain("5");
    expect(r.primary).toContain("min");
  });

  it("shows Due when under one minute", () => {
    const r = formatEtaDisplay("2026-12-17T12:00:20", "diff", now, "en");
    expect(r.primary).toBe("Due");
  });

  it("mixed includes both exact and diff", () => {
    const r = formatEtaDisplay("2026-12-17T12:10:00", "mixed", now, "zh");
    expect(r.primary).toBe("12:10");
    expect(r.secondary).toContain("分鐘");
  });
});

describe("nextEtaFormat", () => {
  it("cycles diff -> exact -> mixed -> diff", () => {
    expect(nextEtaFormat("diff")).toBe("exact");
    expect(nextEtaFormat("exact")).toBe("mixed");
    expect(nextEtaFormat("mixed")).toBe("diff");
  });
});
