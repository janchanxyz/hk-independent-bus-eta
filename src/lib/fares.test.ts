import { describe, it, expect } from "vitest";
import { formatDistAndFare } from "./fares";
import { getJoyYouFare } from "./utils";

describe("getJoyYouFare", () => {
  it("returns empty for A- bus", () => {
    expect(getJoyYouFare("A11", ["ctb"], ["20.0"], 0)).toBe("");
  });
  it("caps low fares", () => {
    expect(getJoyYouFare("1", ["kmb"], ["9.3"], 0)).toBe("2.0");
  });
  it("scales high fares", () => {
    expect(getJoyYouFare("1", ["kmb"], ["15.0"], 0)).toBe("3.0");
  });
});

describe("formatDistAndFare", () => {
  it("omits distance when geo not granted", () => {
    const r = formatDistAndFare({
      stopName: "博物館",
      stopLocation: { lat: 22.301, lng: 114.177 },
      userLocation: { lat: 22.302, lng: 114.177 },
      fares: ["9.3"],
      faresHoliday: null,
      routeNo: "5C",
      co: ["kmb"],
      seq: 0,
      t: (k) => k,
      geoGranted: false,
    });
    expect(r.metaLine).toContain("博物館");
    expect(r.metaLine).not.toContain("米");
    expect(r.fareLabel).toContain("$9.3");
    expect(r.fareLabel).toContain("$2.0");
  });

  it("includes distance when geo granted", () => {
    const r = formatDistAndFare({
      stopName: "博物館",
      stopLocation: { lat: 22.301, lng: 114.177 },
      userLocation: { lat: 22.302, lng: 114.177 },
      fares: ["9.3"],
      faresHoliday: null,
      routeNo: "5C",
      co: ["kmb"],
      seq: 0,
      t: (k) => k,
      geoGranted: true,
    });
    expect(r.metaLine).toContain("米");
  });
});
