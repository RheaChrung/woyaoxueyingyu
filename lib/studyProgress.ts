import { loadProgress } from "@/lib/progress";
import { listTracks } from "@/lib/tracks";
import type { Progress } from "@/lib/types";

export function studyProgress(latest?: Progress) {
  return listTracks().filter(track => track.available).map(track =>
    latest?.trackId === track.id ? latest : loadProgress(track.id),
  );
}
