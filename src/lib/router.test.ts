import { describe, it, expect } from "vitest";
import { matchRoute, langPath } from "./router";

describe("matchRoute", () => {
  it("matches home", () => {
    expect(matchRoute("/zh")).toEqual({ name: "home", params: { lang: "zh" } });
    expect(matchRoute("/en")).toEqual({ name: "home", params: { lang: "en" } });
  });

  it("matches route with panel", () => {
    const m = matchRoute("/zh/route/1+1+abc/3");
    expect(m?.name).toBe("route");
    expect(m?.params.id).toBe("1+1+abc");
    expect(m?.params.panel).toBe("3");
  });

  it("matches settings and board", () => {
    expect(matchRoute("/zh/settings")?.name).toBe("settings");
    expect(matchRoute("/en/board")?.name).toBe("board");
    expect(matchRoute("/zh/search")?.name).toBe("search");
  });

  it("matches stop", () => {
    const m = matchRoute("/zh/stop/STOP123");
    expect(m?.name).toBe("stop");
    expect(m?.params.stopId).toBe("STOP123");
  });
});

describe("langPath", () => {
  it("builds language-prefixed paths", () => {
    expect(langPath("zh")).toBe("/zh");
    expect(langPath("en", "settings")).toBe("/en/settings");
    expect(langPath("zh", "/route/1")).toBe("/zh/route/1");
  });
});
