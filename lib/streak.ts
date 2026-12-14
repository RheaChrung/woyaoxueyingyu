import type { Progress } from "@/lib/types";

export function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  const da = Date.UTC(ay, am - 1, ad);
  const db = Date.UTC(by, bm - 1, bd);
  return Math.round((db - da) / 86_400_000);
}

export function missDays(lastActiveDate: string | null, today: Date): number {
  if (!lastActiveDate) return 999;
  return Math.max(0, daysBetween(lastActiveDate, toDateString(today)));
}

export function dayPart(now: Date): "day" | "night" {
  const h = now.getHours();
  return h >= 20 || h < 5 ? "night" : "day";
}

function previousDay(date: string, offset = 1) {
  const midnight = Date.parse(date + "T00:00:00Z");
  return Number.isFinite(midnight) ? new Date(midnight - offset * 86_400_000).toISOString().slice(0, 10) : date;
}

function checkInHistory(progress: Progress) {
  const history = new Set(progress.checkInDates);
  if (progress.lastActiveDate) {
    for (let offset = 0; offset < Math.min(3660, Math.max(1, progress.streakCount)); offset++) {
      history.add(previousDay(progress.lastActiveDate, offset));
    }
  }
  return history;
}

export function combinedCheckInDates(progresses: Progress[]) {
  return new Set(progresses.flatMap(progress => [...checkInHistory(progress)]));
}

export function combinedStreak(progresses: Progress[], now: Date) {
  const days = combinedCheckInDates(progresses);
  const today = toDateString(now);
  let day = days.has(today) ? today : previousDay(today);
  let count = 0;
  while (days.has(day)) {
    count++;
    day = previousDay(day);
  }
  return count;
}

export function applyCheckIn(progress: Progress, today: Date): Progress {
  const todayStr = toDateString(today);
  if (progress.lastActiveDate === todayStr) {
    return progress;
  }
  let streakCount = 1;
  if (progress.lastActiveDate) {
    const gap = daysBetween(progress.lastActiveDate, todayStr);
    if (gap === 1) streakCount = progress.streakCount + 1;
  }
  return {
    ...progress,
    lastActiveDate: todayStr,
    checkInDates: [...checkInHistory(progress), todayStr],
    streakCount,
  };
}

export function streakDayStatus(date: string, today: string, dates: Set<string>, first: string | undefined): "empty" | "pending" | "checked" | "resumed" | "missed" {
  if (date > today || !first || date < first) return "empty";
  if (dates.has(date)) return date !== first && !dates.has(previousDay(date)) ? "resumed" : "checked";
  return date === today ? "pending" : "missed";
}

export function longestStreak(dates: Set<string>) {
  let longest = 0;
  let count = 0;
  let last: string | undefined;
  for (const date of [...dates].sort()) {
    count = last && daysBetween(last, date) === 1 ? count + 1 : 1;
    longest = Math.max(longest, count);
    last = date;
  }
  return longest;
}

export function streakAt(date: string, dates: Set<string>) {
  let count = 0;
  let day = date;
  while (dates.has(day)) {
    count++;
    day = previousDay(day);
  }
  return count;
}
