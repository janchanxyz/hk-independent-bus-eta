import { ServiceIds } from "./serviceIds";

export { ServiceIds };

export const ServiceMaps: Record<
  string,
  [boolean, boolean, boolean, boolean, boolean, boolean, boolean]
> = {
  31: [false, true, true, true, true, true, false],
  287: [false, true, true, true, true, true, false],
  415: [false, true, true, true, true, true, false],
  63: [false, true, true, true, true, true, true],
  319: [false, true, true, true, true, true, true],
  447: [false, true, true, true, true, true, true],
  416: [true, false, false, false, false, false, true],
  480: [true, false, false, false, false, false, true],
  266: [false, false, true, true, true, false, false],
  271: [false, true, true, true, true, false, false],
  272: [false, false, false, false, false, true, false],
  288: [false, false, false, false, false, false, true],
  320: [true, false, false, false, false, false, false],
  448: [true, false, false, false, false, false, false],
  511: [true, true, true, true, true, true, true],
  111: [true, true, true, false, true, true, true],
  1: [false, true, false, false, false, false, false],
  2: [false, false, true, false, false, false, false],
  4: [false, false, false, true, false, false, false],
  8: [false, false, false, false, true, false, false],
  16: [false, false, false, false, false, true, false],
  32: [false, false, false, false, false, false, true],
  64: [true, false, false, false, false, false, false],
  257: [false, true, false, false, false, false, false],
  258: [false, false, true, false, false, false, false],
  260: [false, false, false, true, false, false, false],
  264: [false, false, false, false, true, false, false],
  999: [false, false, false, false, false, false, false],
};

export function isMatchServiceId(serviceId: string, isHolidayToday: boolean, day = new Date().getDay()): boolean {
  const map = ServiceMaps[serviceId];
  if (!map) return false;
  return !!(map[day] || (map[0] && isHolidayToday));
}

export function isCurrentTimeslot(
  start: string,
  details: [string, string] | null | undefined,
  serviceId: string,
  isHolidayToday: boolean,
  now = new Date()
): boolean {
  if (!isMatchServiceId(serviceId, isHolidayToday, now.getDay())) return false;
  const ts = now.getHours().toString().padStart(2, "0") + now.getMinutes().toString().padStart(2, "0");
  if (details) return start <= ts && ts <= details[0];
  return false;
}

export type FreqSlot = {
  start: string;
  end: string | null;
  intervalMin: number | null;
  highlight: boolean;
};

export type FreqGroup = {
  serviceId: string;
  labelKey: string;
  slots: FreqSlot[];
};

export function buildFreqGroups(
  freq: Record<string, Record<string, [string, string] | null>> | null | undefined,
  isHolidayToday: boolean,
  now = new Date()
): FreqGroup[] {
  if (!freq) return [];
  return Object.entries(freq).map(([serviceId, dayFreq]) => ({
    serviceId,
    labelKey: ServiceIds[serviceId] || "未知日子",
    slots: Object.entries(dayFreq)
      .sort((a, b) => (a[0] < b[0] ? -1 : 1))
      .map(([start, details]) => ({
        start,
        end: details ? details[0] : null,
        intervalMin: details ? parseInt(details[1], 10) / 60 : null,
        highlight: isCurrentTimeslot(start, details, serviceId, isHolidayToday, now),
      })),
  }));
}
