import { AVATARS } from "@/lib/avatarCatalog";
import { dailyProgress } from "@/lib/progress";
import { MAX_HEARTS, type ChestReward, type Progress } from "@/lib/types";

export const STARTER_AVATARS = 8;
export const CHEST_ODDS = { xp: 75, heart: 23, avatar: 2 } as const;
const xpDrops = [5, 10, 15, 25];

export function unlockedAvatars(progresses: Progress[], equipped?: number, original?: number) {
  const unlocked = new Set(Array.from({ length: STARTER_AVATARS }, (_, index) => index));
  for (const progress of progresses) for (const avatar of progress.unlockedAvatarIds ?? []) unlocked.add(avatar);
  for (const avatar of [equipped, original]) {
    if (typeof avatar === "number" && Number.isInteger(avatar) && avatar >= 0 && avatar < AVATARS.length) unlocked.add(avatar);
  }
  return unlocked;
}

export function openDailyChest(progress: Progress, now: Date, unlocked: Set<number>, rng = Math.random, activity?: Pick<NonNullable<Progress["daily"]>, "chestClaimed" | "lessons" | "perfect">): Progress | null {
  const daily = dailyProgress(progress, now);
  const eligible = activity ?? daily;
  if (eligible.chestClaimed || eligible.lessons < 2 || eligible.perfect < 1) return null;

  const roll = rng() * 100;
  const candidates = AVATARS.flatMap((_, index) => unlocked.has(index) ? [] : [index]);
  let reward: ChestReward;
  if (roll >= CHEST_ODDS.xp + CHEST_ODDS.heart && candidates.length) {
    reward = { kind: "avatar", amount: candidates[Math.min(candidates.length - 1, Math.floor(rng() * candidates.length))] };
  } else if (roll >= CHEST_ODDS.xp && roll < CHEST_ODDS.xp + CHEST_ODDS.heart && progress.hearts < MAX_HEARTS) {
    reward = { kind: "heart", amount: 1 };
  } else {
    reward = { kind: "xp", amount: xpDrops[Math.min(xpDrops.length - 1, Math.floor(rng() * xpDrops.length))] };
  }

  const updated = { ...progress, daily: { ...daily, chestClaimed: true, chestReward: reward } };
  switch (reward.kind) {
    case "xp":
      return { ...updated, xp: progress.xp + reward.amount };
    case "heart":
      return { ...updated, hearts: progress.hearts + reward.amount, heartsDate: daily.date };
    case "avatar":
      return { ...updated, unlockedAvatarIds: [...new Set([...(progress.unlockedAvatarIds ?? []), reward.amount])] };
  }
}

const LEGACY_AVATAR_KEY = "wyxyy.legacy-avatar";

export function rememberOriginalAvatar(avatar: number) {
  try {
    if (localStorage.getItem(LEGACY_AVATAR_KEY) === null) localStorage.setItem(LEGACY_AVATAR_KEY, String(avatar));
  } catch { /* keep using the equipped avatar */ }
}

export function legacyAvatar(): number | undefined {
  try {
    const avatar = localStorage.getItem(LEGACY_AVATAR_KEY);
    return avatar === null ? undefined : Number(avatar);
  } catch {
    return undefined;
  }
}
