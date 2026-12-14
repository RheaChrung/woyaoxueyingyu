import { expect, it } from "vitest";
import { AVATARS } from "@/lib/avatarCatalog";
import { openDailyChest, unlockedAvatars } from "@/lib/chest";
import { emptyProgress, inspectProgress, keyFor, saveProgress } from "@/lib/progress";

const now = new Date(2026, 11, 10, 12);
const daily = { date: "2026-12-10", lessons: 2, perfect: 1, chestClaimed: false };
const ready = { ...emptyProgress("crypto"), daily, xp: 20, hearts: 2 };

it("awards XP or a heart from the respective odds bands and converts unavailable rewards to XP", () => {
  const starter = unlockedAvatars([]);
  expect(starter.size).toBe(8);
  expect(openDailyChest(ready, now, starter, () => 0.1)).toMatchObject({ xp: 25, daily: { chestReward: { kind: "xp", amount: 5 } } });
  expect(openDailyChest(ready, now, starter, () => 0.75)).toMatchObject({ hearts: 3, daily: { chestReward: { kind: "heart", amount: 1 } } });
  expect(openDailyChest({ ...ready, hearts: 5 }, now, starter, () => 0.8)).toMatchObject({ hearts: 5, xp: 45 });
  const all = new Set(AVATARS.map((_, index) => index));
  expect(openDailyChest(ready, now, all, () => 0.99)).toMatchObject({ xp: 45, daily: { chestReward: { kind: "xp", amount: 25 } } });
});

it("persists the rare drop, excludes existing companions, and only opens once after the tasks", () => {
  const original = unlockedAvatars([], 8, 9);
  const rolls = [0.98, 0];
  const reward = openDailyChest(ready, now, original, () => rolls.shift()!)!;
  expect(reward).toMatchObject({ unlockedAvatarIds: [10], daily: { chestClaimed: true, chestReward: { kind: "avatar", amount: 10 } } });
  saveProgress(reward, localStorage);
  try {
    const stored = inspectProgress("crypto", localStorage).progress;
    expect(unlockedAvatars([stored]).has(10)).toBe(true);
    expect(stored.daily?.chestReward).toEqual({ kind: "avatar", amount: 10 });
    expect(openDailyChest(stored, now, original)).toBeNull();
  } finally {
    localStorage.removeItem(keyFor("crypto"));
  }
  expect(openDailyChest({ ...ready, daily: { ...daily, perfect: 0 } }, now, original)).toBeNull();
});
