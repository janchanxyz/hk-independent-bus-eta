import { describe, it, expect, beforeEach } from "vitest";
import { applyImportPayload, buildExportPayload, decodeImportParam } from "./importExport";

describe("import/export", () => {
  beforeEach(() => localStorage.clear());

  it("builds payload from localStorage", () => {
    localStorage.setItem("savedEtas", JSON.stringify(["a/b/0"]));
    const p = buildExportPayload();
    expect(p.savedEtas).toEqual(["a/b/0"]);
    expect(p.version).toBe(1);
  });

  it("applies import payload", () => {
    const applied = applyImportPayload({
      savedEtas: ["r/s/1"],
      savedStops: ["S1"],
      collections: [{ name: "X", list: [], schedules: [] }],
    });
    expect(applied).toContain("savedEtas");
    expect(JSON.parse(localStorage.getItem("savedEtas") || "[]")).toEqual(["r/s/1"]);
  });

  it("decodes URI JSON", () => {
    const raw = { savedEtas: ["x"] };
    const enc = encodeURIComponent(JSON.stringify(raw));
    expect(decodeImportParam(enc).savedEtas).toEqual(["x"]);
  });
});
