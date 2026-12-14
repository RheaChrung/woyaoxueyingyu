import { MAX_HEARTS, type Progress } from "@/lib/types";
import { daysBetween, toDateString } from "@/lib/streak";

export function loseHeart(progress: Progress, now: Date = new Date()): Progress {
  return {
    ...progress,
    hearts: Math.max(0, progress.hearts - 1),
    heartsDate: toDateString(now),
  };
}

export function isOutOfHearts(progress: Progress): boolean {
  return progress.hearts <= 0;
}

export function refillHearts(progress: Progress, now: Date = new Date()): Progress {
  return { ...progress, hearts: MAX_HEARTS, heartsDate: toDateString(now) };
}

/**
 * Daily refill: if hearts are below max and they were last changed on an earlier
 * calendar day, restore to MAX_HEARTS. Progress saved before heartsDate existed
 * falls back to lastActiveDate.
 */
export function refillHeartsIfNewDay(progress: Progress, now: Date): Progress {
  if (progress.hearts >= MAX_HEARTS) return progress;
  const stamp = progress.heartsDate ?? progress.lastActiveDate ?? null;
  if (stamp && daysBetween(stamp, toDateString(now)) >= 1) {
    return refillHearts(progress, now);
  }
  return progress;
}
