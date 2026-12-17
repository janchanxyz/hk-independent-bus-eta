import { writable, derived, get } from "svelte/store";

export interface EmotionCheckIn {
  happiness?: "😄" | "😊" | "🙂" | "😐" | "😟" | "😫" | "😭" | null;
  moodScene?:
    | "Work"
    | "Gathering"
    | "Exercise"
    | "Leisure"
    | "Dining"
    | "Rest"
    | null;
  gratitudeObj?:
    | "Self"
    | "Friend"
    | "Family"
    | "Partner"
    | "Fellow"
    | "Stranger"
    | null;
  gratitudeCnt?: "0" | "1" | "2" | "3" | "4" | "5+" | null;
  ts: number;
}

export const CheckInOptions: Record<keyof EmotionCheckIn, string[]> = {
  happiness: ["😄", "😊", "🙂", "😐", "😟", "😫", "😭"],
  moodScene: ["Gathering", "Exercise", "Work", "Leisure", "Dining", "Rest"],
  gratitudeObj: ["Friend", "Partner", "Family", "Fellow", "Self", "Stranger"],
  gratitudeCnt: ["0", "1", "2", "3", "4", "5+"],
  ts: [],
};

function load(): EmotionCheckIn[] {
  try {
    return JSON.parse(localStorage.getItem("emotion-checkins") ?? "[]");
  } catch {
    return [];
  }
}

export const checkIns = writable<EmotionCheckIn[]>(load());
checkIns.subscribe((v) =>
  localStorage.setItem("emotion-checkins", JSON.stringify(v))
);

export const lastCheckIn = derived(checkIns, ($c) => $c.slice(-1)[0]);
export const isRemind = derived(checkIns, ($c) => {
  if ($c.length === 0) return true;
  return $c.slice(-1)[0].ts <= Date.now() - 16 * 60 * 60 * 1000;
});

export function addCheckin(checkIn: EmotionCheckIn) {
  checkIns.update((prev) => [...prev, checkIn]);
}

export function updateLastCheckIn(checkIn: EmotionCheckIn) {
  checkIns.update((prev) => [...prev.slice(0, -1), checkIn]);
}
