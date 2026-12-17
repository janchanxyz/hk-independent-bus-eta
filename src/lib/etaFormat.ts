import type { EtaFormat } from "../data";
import dayjs from "dayjs";

/** Format a single ETA for display, matching the React app semantics. */
export function formatEtaDisplay(
  etaIso: string | null | undefined,
  format: EtaFormat,
  now: Date = new Date(),
  lang: "zh" | "en" = "zh"
): { primary: string; secondary?: string } {
  if (!etaIso) return { primary: "-" };
  const eta = dayjs(etaIso);
  if (!eta.isValid()) return { primary: "-" };
  const diffMin = Math.max(0, Math.round(eta.diff(now, "minute", true)));
  const exact = eta.format("HH:mm");
  const due = lang === "en" ? "Due" : "即將到達";
  const unit = lang === "en" ? "min" : "分鐘";
  const diff = diffMin < 1 ? due : diffMin + " " + unit;
  if (format === "exact") return { primary: exact };
  if (format === "diff") return { primary: diff };
  return { primary: exact, secondary: diff };
}

export function nextEtaFormat(current: EtaFormat): EtaFormat {
  if (current === "diff") return "exact";
  if (current === "exact") return "mixed";
  return "diff";
}
