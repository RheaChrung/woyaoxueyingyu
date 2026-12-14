import { expect, it } from "vitest";
import { emptyProgress } from "@/lib/progress";
import { spendableXp } from "@/lib/rewards";
import { combinedCheckInDates, combinedStreak, longestStreak } from "@/lib/streak";
import { celebrationMilestone } from "@/lib/streakMilestones";
import { repairStreakDay } from "@/lib/streakRepair";

it("deducts 30 XP once and reconnects cross-track study days", () => {
  const before = [
    { ...emptyProgress("crypto"), xp: 20, checkInDates: ["2026-12-06", "2026-12-07", "2026-12-09"] },
    { ...emptyProgress("finance"), xp: 25, checkInDates: ["2026-12-10"] },
  ];
  const now = new Date(2026, 11, 10, 12);
  expect(combinedStreak(before, now)).toBe(2);
  expect(repairStreakDay(before, "2026-12-10", "2026-12-10")).toBeNull();
  const after = repairStreakDay(before, "2026-12-08", "2026-12-10")!;
  expect(after.map(spendableXp)).toEqual([0, 15]);
  expect(after.flatMap(entry => entry.repairedDates ?? [])).toEqual(["2026-12-08"]);
  expect(combinedStreak(after, now)).toBe(5);
  expect(longestStreak(combinedCheckInDates(after))).toBe(5);
  expect(celebrationMilestone(2, 5)?.days).toBe(5);
  expect(celebrationMilestone(5, 6)).toBeUndefined();
  expect(repairStreakDay(after, "2026-12-08", "2026-12-10")).toBeNull();
});
