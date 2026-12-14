import type { Progress } from "@/lib/types";

export function xpForLesson(opts: {
  correct: number;
  total: number;
  perfect: boolean;
}): number {
  return 10 + opts.correct + (opts.perfect ? 5 : 0);
}

export function applyXp(progress: Progress, amount: number): Progress {
  return { ...progress, xp: progress.xp + amount };
}
