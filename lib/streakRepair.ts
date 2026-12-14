import { spendableXp } from "@/lib/rewards";
import { combinedCheckInDates } from "@/lib/streak";
import type { Progress } from "@/lib/types";

export const STREAK_REPAIR_PRICE = 30;

export function repairStreakDay(progresses: Progress[], date: string, today: string) {
  const days = combinedCheckInDates(progresses);
  const first = [...days].sort()[0];
  if (!first || date <= first || date >= today || days.has(date) ||
    progresses.reduce((sum, progress) => sum + spendableXp(progress), 0) < STREAK_REPAIR_PRICE) return null;

  let remaining = STREAK_REPAIR_PRICE;
  let recorded = false;
  return progresses.map(progress => {
    const debit = Math.min(remaining, spendableXp(progress));
    if (!debit) return progress;
    remaining -= debit;
    const next = { ...progress, spentXp: (progress.spentXp ?? 0) + debit };
    if (!recorded) {
      next.checkInDates = [...(progress.checkInDates ?? []), date];
      next.repairedDates = [...(progress.repairedDates ?? []), date];
      recorded = true;
    }
    return next;
  });
}
