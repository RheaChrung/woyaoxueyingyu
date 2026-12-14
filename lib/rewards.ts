import { MAX_HEARTS, type Progress } from "@/lib/types";

export const HEART_PRICE = 30;

export function spendableXp(progress: Progress) {
  return Math.max(0, progress.xp - (progress.spentXp ?? 0));
}

export function redeemHeart(progress: Progress, today: string): Progress | null {
  if (progress.hearts >= MAX_HEARTS || spendableXp(progress) < HEART_PRICE) return null;
  return { ...progress, hearts: progress.hearts + 1, heartsDate: today, spentXp: (progress.spentXp ?? 0) + HEART_PRICE };
}

export function completeReview(progress: Progress, today: string): Progress {
  const updated = { ...progress, reviewStars: (progress.reviewStars ?? 0) + 1 };
  if (progress.hearts >= MAX_HEARTS) return updated;
  return { ...updated, hearts: progress.hearts + 1, heartsDate: today };
}
