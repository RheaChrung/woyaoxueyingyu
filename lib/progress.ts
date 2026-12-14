import { AVATARS } from "@/lib/avatarCatalog";
import {
  MAX_HEARTS,
  STORAGE_KEY,
  type Progress,
  type TrackId,
} from "@/lib/types";

import { toDateString } from "@/lib/streak";

export function keyFor(trackId: TrackId): string {
  return `${STORAGE_KEY}:${trackId}`;
}

export function emptyProgress(trackId: TrackId): Progress {
  return {
    trackId,
    completedNodeIds: [],
    xp: 0,
    hearts: MAX_HEARTS,
    streakCount: 0,
    lastActiveDate: null,
    wrongTermIds: [],
    heartsDate: null,
  };
}

function getStorage(storage?: Storage): Storage | null {
  if (storage) return storage;
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isDateOrNull(v: unknown): v is string | null {
  return v === null || (typeof v === "string" && DATE_RE.test(v));
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}

function isNonNegNumber(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v) && v >= 0;
}

export interface ProgressInspection {
  progress: Progress;
  /** true when a stored entry existed but was unreadable / invalid → fell back to empty progress */
  corrupted: boolean;
}

/**
 * Load progress and report whether the stored entry was corrupt.
 * Corrupt = invalid JSON, not an object, wrong trackId, or any field with a bad type/range.
 * Corrupt entries fall back to empty progress (the bad raw value is left in storage
 * until the user resets, so the UI can offer a reset prompt).
 */
function inspectTrackProgress(trackId: TrackId, storage?: Storage): ProgressInspection {
  const empty = emptyProgress(trackId);
  const store = getStorage(storage);
  if (!store) return { progress: empty, corrupted: false };
  let raw: string | null;
  try {
    raw = store.getItem(keyFor(trackId));
  } catch {
    return { progress: empty, corrupted: false };
  }
  if (raw === null) return { progress: empty, corrupted: false };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { progress: empty, corrupted: true };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { progress: empty, corrupted: true };
  }
  const o = parsed as Record<string, unknown>;
  const base = emptyProgress(trackId);
  // Missing fields fall back to defaults (older saves); present-but-invalid fields = corrupt.
  const missing = (v: unknown) => v === undefined;
  const heartsDate = missing(o.heartsDate) ? null : o.heartsDate;
  const valid =
    o.trackId === trackId &&
    (missing(o.completedNodeIds) || isStringArray(o.completedNodeIds)) &&
    (missing(o.wrongTermIds) || isStringArray(o.wrongTermIds)) &&
    (missing(o.xp) || isNonNegNumber(o.xp)) &&
    (missing(o.streakCount) || isNonNegNumber(o.streakCount)) &&
    (missing(o.hearts) ||
      (typeof o.hearts === "number" &&
        Number.isInteger(o.hearts) &&
        o.hearts >= 0 &&
        o.hearts <= MAX_HEARTS)) &&
    (missing(o.lastActiveDate) || isDateOrNull(o.lastActiveDate)) &&
    isDateOrNull(heartsDate);
  if (!valid) return { progress: empty, corrupted: true };

  return {
    progress: {
      trackId,
      completedNodeIds: [...((o.completedNodeIds as string[] | undefined) ?? base.completedNodeIds)],
      xp: (o.xp as number | undefined) ?? base.xp,
      hearts: (o.hearts as number | undefined) ?? base.hearts,
      streakCount: (o.streakCount as number | undefined) ?? base.streakCount,
      lastActiveDate: (o.lastActiveDate as string | null | undefined) ?? null,
      wrongTermIds: [...((o.wrongTermIds as string[] | undefined) ?? base.wrongTermIds)],
      heartsDate: heartsDate as string | null,
      ...readAwards(o),
    },
    corrupted: false,
  };
}

const sharedHeartsKey = `${STORAGE_KEY}:shared-hearts`;
const heartTracks: TrackId[] = ["crypto", "finance", "ai"];

function sharedHearts(store: Storage, today: string): Pick<Progress, "hearts" | "heartsDate"> {
  try {
    const raw = store.getItem(sharedHeartsKey);
    if (raw !== null) {
      const saved = JSON.parse(raw);
      if (saved?.heartsDate === today && Number.isInteger(saved.hearts) && saved.hearts >= 0 && saved.hearts <= MAX_HEARTS) return saved;
      return { hearts: MAX_HEARTS, heartsDate: today };
    }
    const stamped = heartTracks.map(track => inspectTrackProgress(track, store).progress)
      .filter(progress => (progress.heartsDate ?? progress.lastActiveDate) === today);
    return { hearts: Math.min(MAX_HEARTS, ...stamped.map(progress => progress.hearts)), heartsDate: today };
  } catch {
    return { hearts: MAX_HEARTS, heartsDate: today };
  }
}

export function inspectProgress(trackId: TrackId, storage?: Storage): ProgressInspection {
  const result = inspectTrackProgress(trackId, storage);
  const store = storage ? null : getStorage();
  return store ? { ...result, progress: { ...result.progress, ...sharedHearts(store, toDateString(new Date())) } } : result;
}

export function saveHeartProgress(progress: Progress): void {
  try {
    getStorage()?.setItem(sharedHeartsKey, JSON.stringify({ hearts: progress.hearts, heartsDate: progress.heartsDate }));
  } catch { /* continue saving the course progress */ }
  saveProgress(progress);
}

export function loadProgress(trackId: TrackId, storage?: Storage): Progress {
  return inspectProgress(trackId, storage).progress;
}

let pendingWrites: Promise<void> = Promise.resolve();
export async function syncProgressFromServer(trackId: TrackId): Promise<Progress> {
  const local = inspectProgress(trackId);
  try {
    const response = await fetch(`/api/progress/${trackId}`, {cache: "no-store"});
    if (!response.ok) return local.progress;
    const remote = await response.json();
    if (remote && !local.corrupted) {
      const store = getStorage();
      if (store?.getItem(keyFor(trackId)) === null) { saveProgress(remote); return loadProgress(trackId); }
    }
    if (!local.corrupted) saveProgress(local.progress);
  } catch { /* local progress remains available offline */ }
  return loadProgress(trackId);
}
export function saveProgress(progress: Progress, storage?: Storage): void {
  const store = getStorage(storage);
  try {
    store?.setItem(keyFor(progress.trackId), JSON.stringify(progress));
    if (!storage && typeof window !== "undefined") {
      const snapshot = JSON.stringify(progress);
      pendingWrites = pendingWrites.catch(() => {}).then(async () => {
        try { await fetch(`/api/progress/${progress.trackId}`, { method: "PUT", headers: {"Content-Type": "application/json"}, body: snapshot }); } catch { /* offline fallback */ }
      });
    }
  } catch {
    // storage full / blocked: keep in-memory progress only
  }
}

export function resetProgress(trackId: TrackId, storage?: Storage): Progress {
  const fresh = emptyProgress(trackId);
  saveProgress(fresh, storage);
  return fresh;
}

function readAwards(value: Record<string, unknown>): Pick<Progress, "nodeStars" | "daily" | "reviewStars" | "spentXp" | "seenTermIds" | "checkInDates" | "repairedDates" | "unlockedAvatarIds"> {
  const awards: Pick<Progress, "nodeStars" | "daily" | "reviewStars" | "spentXp" | "seenTermIds" | "checkInDates" | "repairedDates" | "unlockedAvatarIds"> = {};
  if (value.nodeStars && typeof value.nodeStars === "object" && !Array.isArray(value.nodeStars)) {
    awards.nodeStars = Object.fromEntries(Object.entries(value.nodeStars)
      .filter(([, count]) => Number.isInteger(count) && count >= 1 && count <= 3));
  }
  if (typeof value.reviewStars === "number" && Number.isSafeInteger(value.reviewStars) && value.reviewStars >= 0) {
    awards.reviewStars = value.reviewStars;
  }
  if (typeof value.spentXp === "number" && Number.isSafeInteger(value.spentXp) && value.spentXp >= 0) awards.spentXp = value.spentXp;
  if (isStringArray(value.seenTermIds)) awards.seenTermIds = [...new Set(value.seenTermIds)];
  if (isStringArray(value.checkInDates)) awards.checkInDates = [...new Set(value.checkInDates.filter(date => DATE_RE.test(date)))];
  if (isStringArray(value.repairedDates)) awards.repairedDates = [...new Set(value.repairedDates.filter(date => DATE_RE.test(date)))];
  if (Array.isArray(value.unlockedAvatarIds)) awards.unlockedAvatarIds = [...new Set(value.unlockedAvatarIds.filter(id => Number.isInteger(id) && id >= 0 && id < AVATARS.length))];
  const daily = value.daily as Progress["daily"];
  if (daily && typeof daily.date === "string" && DATE_RE.test(daily.date) &&
    Number.isInteger(daily.lessons) && daily.lessons >= 0 &&
    Number.isInteger(daily.perfect) && daily.perfect >= 0 &&
    typeof daily.chestClaimed === "boolean") {
    const { date, lessons, perfect, chestClaimed, chestReward: reward } = daily;
    awards.daily = { date, lessons, perfect, chestClaimed };
    if (reward && Number.isInteger(reward.amount) && (
      (reward.kind === "xp" && [5, 10, 15, 25].includes(reward.amount)) ||
      (reward.kind === "heart" && reward.amount === 1) ||
      (reward.kind === "avatar" && reward.amount >= 0 && reward.amount < AVATARS.length)
    )) awards.daily.chestReward = reward;
  }
  return awards;
}

export function dailyProgress(progress: Progress, now: Date): NonNullable<Progress["daily"]> {
  const date = toDateString(now);
  return progress.daily?.date === date
    ? progress.daily
    : { date, lessons: 0, perfect: 0, chestClaimed: false };
}

export function markNodeComplete(progress: Progress, nodeId: string, stars?: number, now = new Date()): Progress {
  if (stars !== undefined) {
    const completed = markNodeComplete(progress, nodeId);
    const daily = dailyProgress(progress, now);
    return {
      ...completed,
      nodeStars: { ...progress.nodeStars, [nodeId]: Math.max(stars, progress.nodeStars?.[nodeId] ?? 0) },
      daily: { ...daily, lessons: daily.lessons + 1, perfect: daily.perfect + Number(stars === 3) },
    };
  }
  if (progress.completedNodeIds.includes(nodeId)) return progress;
  return {
    ...progress,
    completedNodeIds: [...progress.completedNodeIds, nodeId],
  };
}

export function addWrongTerm(progress: Progress, termId: string): Progress {
  if (progress.wrongTermIds.includes(termId)) return progress;
  return {
    ...progress,
    wrongTermIds: [...progress.wrongTermIds, termId],
  };
}
