import { redeemSharedHeart, totalSpendableXp } from "@/lib/rewards";
import { afterEach, expect, it, vi } from "vitest";
import { emptyProgress, loadProgress, markNodeComplete, saveHeartProgress, saveProgress } from "@/lib/progress";
import { openDailyChest } from "@/lib/chest";
import { sharedDailyProgress, studyProgress } from "@/lib/studyProgress";

afterEach(() => { localStorage.clear(); vi.unstubAllGlobals(); vi.useRealTimers(); });

it("shares heart changes across tracks and refills all five on a new day", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 14, 12));
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
  saveProgress({ ...emptyProgress("crypto"), hearts: 3, heartsDate: "2026-12-14" }, localStorage);
  expect(loadProgress("ai").hearts).toBe(3);
  saveHeartProgress({ ...loadProgress("ai"), hearts: 2 });
  expect(loadProgress("crypto").hearts).toBe(2);
  expect(loadProgress("finance").hearts).toBe(2);
  vi.setSystemTime(new Date(2026, 11, 15, 12));
  expect(loadProgress("ai").hearts).toBe(5);
});

it("counts lessons across tracks without crediting a second chest", () => {
  const now = new Date();
  saveProgress(markNodeComplete(emptyProgress("crypto"), "node-1", 3, now), localStorage);
  saveProgress(markNodeComplete(emptyProgress("finance"), "finance-node-1", 2, now), localStorage);
  const activity = sharedDailyProgress(studyProgress(), now);
  expect(activity).toMatchObject({ lessons: 2, perfect: 1, chestClaimed: false });
  const opened = openDailyChest(loadProgress("ai"), now, new Set(), () => 0.1, activity)!;
  expect(opened.daily).toMatchObject({ chestClaimed: true, lessons: 0 });
  saveProgress(opened, localStorage);
  const after = sharedDailyProgress(studyProgress(), now);
  expect(after).toMatchObject({ lessons: 2, perfect: 1, chestClaimed: true });
  expect(openDailyChest(loadProgress("finance"), now, new Set(), () => 0.1, after)).toBeNull();
});

it("uses XP from multiple courses for a shared heart", () => {
  const ai = { ...emptyProgress("ai"), hearts: 1, xp: 10 };
  const crypto = { ...emptyProgress("crypto"), xp: 25 };
  const finance = emptyProgress("finance");
  const result = redeemSharedHeart(ai, [ai, crypto, finance], "2026-12-14")!;
  expect(result.current).toMatchObject({ hearts: 2, spentXp: 10 });
  expect(result.debited).toEqual([{ ...crypto, spentXp: 20 }]);
  expect(totalSpendableXp([result.current, ...result.debited, finance])).toBe(5);
  expect(redeemSharedHeart(ai, [finance], "2026-12-14")).toBeNull();
});
