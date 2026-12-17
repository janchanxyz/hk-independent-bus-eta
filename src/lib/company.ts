import type { Company } from "hk-bus-eta";

/** Operator label under route number, matching React RouteNoCompany. */
export function companyLabel(co: Company[] | undefined, lang: "zh" | "en"): string {
  if (!co || !co.length) return "";
  const map: Record<string, { zh: string; en: string }> = {
    kmb: { zh: "九巴", en: "KMB" },
    ctb: { zh: "城巴", en: "CTB" },
    nlb: { zh: "嶼巴", en: "NLB" },
    lrtfeeder: { zh: "港鐵巴士", en: "MTR Bus" },
    gmb: { zh: "專線小巴", en: "GMB" },
    lightRail: { zh: "輕鐵", en: "Light Rail" },
    mtr: { zh: "港鐵", en: "MTR" },
    sunferry: { zh: "新渡輪", en: "Sun Ferry" },
    fortuneferry: { zh: "富裕小輪", en: "Fortune Ferry" },
    hkkf: { zh: "港九小輪", en: "HKKF" },
  };
  return co
    .map((c) => map[c]?.[lang] || c)
    .join("+");
}
