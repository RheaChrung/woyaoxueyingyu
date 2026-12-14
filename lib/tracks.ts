import tracksJson from "@/data/tracks.json";
import type { TrackId, TrackMeta } from "@/lib/types";
export { APP_NAME, MAX_HEARTS, STORAGE_KEY } from "@/lib/types";

const tracks = tracksJson as TrackMeta[];

export function listTracks(): TrackMeta[] {
  return tracks;
}

export function getTrack(id: TrackId): TrackMeta | undefined {
  return tracks.find((t) => t.id === id);
}
