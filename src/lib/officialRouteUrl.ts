import type { Company, RouteListEntry } from "hk-bus-eta";

export function officialRouteSites(
  entry: Pick<RouteListEntry, "route" | "co" | "gtfsId">,
  language: "zh" | "en"
): Array<{ co: Company; url: string }> {
  const { route, co, gtfsId } = entry;
  return (co || []).map((c) => {
    switch (c) {
      case "ctb":
        return {
          co: c,
          url: `https://mobile.citybus.com.hk/nwp3/?f=1&ds=${route}&dsmode=1&l=${language === "zh" ? 0 : 1}`,
        };
      case "kmb":
        return {
          co: c,
          url: `https://search.kmb.hk/KMBWebSite/?action=routesearch&route=${route}&lang=${language === "zh" ? "zh-hk" : "en"}`,
        };
      case "gmb":
        return {
          co: c,
          url: `https://h2-app-rr.hkemobility.gov.hk/ris_page/get_gmb_detail.php?lang=${language === "zh" ? "TC" : "EN"}&route_id=${gtfsId}`,
        };
      case "nlb":
        return {
          co: c,
          url: `https://www.nlb.com.hk/${language === "zh" ? "tc" : "en"}/route?q=${route}`,
        };
      case "lrtfeeder":
        return {
          co: c,
          url: `https://www.mtr.com.hk/${language === "zh" ? "ch" : "en"}/customer/services/searchBusRouteDetails.php?routeID=${route}`,
        };
      case "lightRail":
        return {
          co: c,
          url: `https://www.mtr.com.hk/${language === "zh" ? "ch" : "en"}/customer/services/schedule_index.html`,
        };
      case "mtr":
        return {
          co: c,
          url: `https://www.mtr.com.hk/${language === "zh" ? "ch" : "en"}/customer/services/train_service_index.html`,
        };
      default:
        return { co: c, url: "" };
    }
  });
}
