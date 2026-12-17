import type { Company, Location as GeoLocation } from "hk-bus-eta";
import { getDistance, getDistanceWithUnit, getJoyYouFare } from "./utils";

export function formatDistAndFare(opts: {
  stopName: string;
  stopLocation: GeoLocation;
  userLocation: GeoLocation;
  fares: string[] | null | undefined;
  faresHoliday: string[] | null | undefined;
  routeNo: string;
  co: Company[];
  seq: number;
  t: (k: string) => string;
  geoGranted: boolean;
}): { distanceLabel: string; fareLabel: string; metaLine: string } {
  const joy = getJoyYouFare(opts.routeNo, opts.co, opts.fares ?? null, opts.seq);
  const fareParts = [
    opts.fares && opts.fares[opts.seq] ? "$" + opts.fares[opts.seq] : "",
    opts.faresHoliday && opts.faresHoliday[opts.seq]
      ? "$" + opts.faresHoliday[opts.seq]
      : "",
    joy ? "$" + joy : "",
  ].filter(Boolean);
  const fareLabel = fareParts.length ? "(" + fareParts.join(", ") + ")" : "";

  if (!opts.geoGranted || opts.stopLocation.lat === 0) {
    // Match React: name + fullwidth space + (fares) without distance
    return {
      distanceLabel: "",
      fareLabel,
      metaLine: opts.stopName + "　" + (fareLabel || ""),
    };
  }

  const dist = getDistance(opts.userLocation, opts.stopLocation);
  const du = getDistanceWithUnit(dist);
  const distanceLabel = du.distance.toFixed(du.decimalPlace) + opts.t(du.unit);
  return {
    distanceLabel,
    fareLabel,
    metaLine:
      opts.stopName +
      " - " +
      distanceLabel +
      "　" +
      (fareLabel || ""),
  };
}
