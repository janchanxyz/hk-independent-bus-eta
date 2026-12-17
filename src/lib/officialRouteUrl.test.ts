import { describe, expect, it } from "vitest";
import { officialRouteSites } from "./officialRouteUrl";

describe("officialRouteSites", () => {
  it("builds kmb and ctb urls", () => {
    const sites = officialRouteSites({ route: "1", co: ["kmb", "ctb"], gtfsId: "" }, "zh");
    expect(sites).toHaveLength(2);
    expect(sites[0].url).toContain("kmb.hk");
    expect(sites[1].url).toContain("citybus");
  });
});
