import proj4 from "proj4";
import type { Location, StopList } from "hk-bus-eta";

export interface Address {
  label: string;
  location: Location;
}

interface Suggestion {
  address: { zh: string; en: string };
  name: { zh: string; en: string };
  lat: number;
  lng: number;
}

const HK1980 =
  "+proj=tmerc +lat_0=22.31213333333334 +lon_0=114.1785555555556 +k=1 +x_0=836694.05 +y_0=819069.8 +ellps=intl +towgs84=-162.619,-276.959,-161.764,0.067753,-2.24365,-1.15883,-1.09425 +units=m +no_defs";
const WGS84 = "+proj=longlat +ellps=WGS84 +datum=WGS84 +no_defs";

export async function loadAddressFromGeodata(
  addr: string,
  signal?: AbortSignal
): Promise<Suggestion[]> {
  if (!addr) return [];
  const suggestions = await fetch(
    "https://www.map.gov.hk/gs/api/v1.0.0/locationSearch?q=" + encodeURI(addr),
    { signal }
  ).then((res) => res.json());
  if (!Array.isArray(suggestions)) return [];
  return suggestions.map((sug: any) => {
    const [lng, lat] = proj4(HK1980, WGS84, [sug.x, sug.y]) as [number, number];
    return {
      address: { zh: sug.addressZH, en: sug.addressEN },
      name: { zh: sug.nameZH, en: sug.nameEN },
      lat,
      lng,
    };
  });
}

export function matchStops(
  query: string,
  stopList: StopList,
  language: "zh" | "en",
  stationLabel: string
): Address[] {
  if (!query) return [];
  const q = query.toLowerCase();
  return Object.values(stopList)
    .filter(
      (stop) =>
        stop.name.zh.includes(query) || stop.name.en.toLowerCase().includes(q)
    )
    .map((stop) => ({
      label: stop.name[language] + " - " + stationLabel,
      location: stop.location,
    }))
    .slice(0, 10);
}
