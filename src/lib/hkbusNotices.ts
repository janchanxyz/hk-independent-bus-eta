export interface HkbusNotice {
  id: string;
  content: { zh: string[]; en: string[] };
  url: string;
  link: { zh: string; en: string };
  enableLinkInIos: boolean;
  startDate: Date;
  endDate: Date;
  isShown: boolean;
  probability?: number;
  icon?: "info" | "warning";
}

export async function fetchHkbusNotices(
  closedIds: string[]
): Promise<HkbusNotice[]> {
  const r = await fetch("https://notice.hkbus.app/notices.json");
  if (!r.ok) throw new Error("notice fetch " + r.status);
  const data = (await r.json()) as any[];
  const now = new Date();
  const rolled = new Map<string, boolean>();
  return data
    .filter(({ id }) => id !== "safety-speak-up-do-not-delete-always-first")
    .filter(
      ({ id, probability }) =>
        probability !== undefined || !closedIds.includes(id)
    )
    .map((notice) => ({
      ...notice,
      startDate: notice.startDate ? new Date(notice.startDate) : new Date(),
      endDate: new Date(notice.endDate),
    }))
    .filter((n) => n.startDate <= now && n.endDate >= now)
    .filter(({ id, probability }) => {
      if (!rolled.has(id)) rolled.set(id, Math.random() < (probability ?? 1));
      return rolled.get(id);
    }) as HkbusNotice[];
}
