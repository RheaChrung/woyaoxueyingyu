import { MAX_HEARTS, type Progress } from "@/lib/types";

export const HEART_PRICE = 30;

export function spendableXp(progress: Progress) {
  return Math.max(0, progress.xp - (progress.spentXp ?? 0));
}

export function totalSpendableXp(progresses: Progress[]) {
  return progresses.reduce((total, progress) => total + spendableXp(progress), 0);
}

export function redeemHeart(progress: Progress, today: string): Progress | null {
  if (progress.hearts >= MAX_HEARTS || spendableXp(progress) < HEART_PRICE) return null;
  return { ...progress, hearts: progress.hearts + 1, heartsDate: today, spentXp: (progress.spentXp ?? 0) + HEART_PRICE };
}

export function redeemSharedHeart(current: Progress, others: Progress[], today: string) {
  const tracks = [current, ...others.filter(track => track.trackId !== current.trackId)];
  if (current.hearts >= MAX_HEARTS || totalSpendableXp(tracks) < HEART_PRICE) return null;
  let remaining = HEART_PRICE;
  const [first, ...rest] = tracks.map(track => {
    const debit = Math.min(remaining, spendableXp(track));
    remaining -= debit;
    return debit ? { ...track, spentXp: (track.spentXp ?? 0) + debit } : track;
  });
  return {
    current: { ...first, hearts: current.hearts + 1, heartsDate: today },
    debited: rest.filter(track => !others.includes(track)),
  };
}

export function completeReview(progress: Progress, today: string): Progress {
  const updated = { ...progress, reviewStars: (progress.reviewStars ?? 0) + 1 };
  if (progress.hearts >= MAX_HEARTS) return updated;
  return { ...updated, hearts: progress.hearts + 1, heartsDate: today };
}
