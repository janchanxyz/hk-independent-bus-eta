import type { RouteCollection } from "../@types/types";

export function reorderCollections(
  list: RouteCollection[],
  from: number,
  to: number
): RouteCollection[] {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) {
    return list;
  }
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function defaultCollections(): RouteCollection[] {
  return [
    {
      name: "Home",
      list: [],
      schedules: Array(7)
        .fill(0)
        .map((_, idx) => ({
          day: idx,
          start: { hour: 0, minute: 0 },
          end: { hour: 23, minute: 59 },
        })),
    },
    {
      name: "Work",
      list: [],
      schedules: [1, 2, 3, 4, 5].map((day) => ({
        day,
        start: { hour: 7, minute: 30 },
        end: { hour: 11, minute: 30 },
      })),
    },
  ];
}
