import { dailyProgress, loadProgress } from "@/lib/progress";
import { listTracks } from "@/lib/tracks";
import type { Progress } from "@/lib/types";

export function studyProgress(latest?: Progress) {
  return listTracks().filter(track => track.available).map(track =>
    latest?.trackId === track.id ? latest : loadProgress(track.id),
  );
}

export function sharedDailyProgress(progresses: Progress[], now: Date) {
  const days = progresses.map(progress => dailyProgress(progress, now));
  const claimed = days.find(day => day.chestClaimed && day.chestReward) ?? days.find(day => day.chestClaimed);
  return {
    lessons: days.reduce((sum, day) => sum + day.lessons, 0),
    perfect: days.reduce((sum, day) => sum + day.perfect, 0),
    chestClaimed: !!claimed,
    chestReward: claimed?.chestReward,
  };
}
