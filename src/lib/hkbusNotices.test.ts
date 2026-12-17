import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchHkbusNotices } from "./hkbusNotices";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchHkbusNotices", () => {
  it("drops the safety speak-up notice and keeps other current notices", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => [
          {
            id: "safety-speak-up-do-not-delete-always-first",
            content: {
              zh: ["遇到或見到非禮、偷拍，即管發聲求助", "通知車長／車站職員，或致電 999"],
              en: ["Groping or upskirting? Speak up.", "Tell staff or call 999."],
            },
            url: "https://example.com",
            link: { zh: "", en: "" },
            enableLinkInIos: false,
            startDate: "2026-10-12T00:00:00.000Z",
            endDate: "2099-12-31T15:59:59.000Z",
            isShown: true,
            probability: 1,
          },
          {
            id: "2026-01-01_BusRouteChanges",
            content: { zh: ["香港巴士大典"], en: ["wiki"] },
            url: "https://example.com",
            link: { zh: "", en: "" },
            enableLinkInIos: false,
            startDate: "2026-01-01T00:00:00.000Z",
            endDate: "2027-02-01T00:00:00.000Z",
            isShown: true,
          },
        ],
      }))
    );
    const notices = await fetchHkbusNotices([]);
    expect(notices.map((n) => n.id)).toEqual(["2026-01-01_BusRouteChanges"]);
  });
});
