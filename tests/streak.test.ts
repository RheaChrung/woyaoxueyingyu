import { describe, it, expect } from "vitest";
import {
  toDateString,
  daysBetween,
  missDays,
  dayPart,
  applyCheckIn,
  combinedStreak,

} from "@/lib/streak";
import { emptyProgress } from "@/lib/progress";

describe("streak", () => {
  it("toDateString formats local YMD", () => {
    expect(toDateString(new Date(2026, 11, 8, 15, 0, 0))).toBe("2026-12-08");
  });

  it("daysBetween counts calendar gaps", () => {
    expect(daysBetween("2026-12-06", "2026-12-08")).toBe(2);
  });

  it("missDays is 0 when last active is today", () => {
    const today = new Date(2026, 11, 8, 12);
    expect(missDays("2026-12-08", today)).toBe(0);
  });

  it("missDays is 3 when last active was 3 days ago", () => {
    const today = new Date(2026, 11, 8, 12);
    expect(missDays("2026-12-05", today)).toBe(3);
  });

  it("missDays is Infinity-ish large when never active", () => {
    expect(missDays(null, new Date(2026, 11, 8))).toBeGreaterThanOrEqual(999);
  });

  it("dayPart night after 20:00", () => {
    expect(dayPart(new Date(2026, 11, 8, 21))).toBe("night");
    expect(dayPart(new Date(2026, 11, 8, 10))).toBe("day");
  });

  it("applyCheckIn increments streak across consecutive days", () => {
    let p = emptyProgress("crypto");
    p = applyCheckIn(p, new Date(2026, 11, 7, 12));
    expect(p.streakCount).toBe(1);
    p = applyCheckIn(p, new Date(2026, 11, 8, 12));
    expect(p.streakCount).toBe(2);
  });

  it("applyCheckIn same day is idempotent", () => {
    let p = emptyProgress("crypto");
    p = applyCheckIn(p, new Date(2026, 11, 8, 9));
    p = applyCheckIn(p, new Date(2026, 11, 8, 18));
    expect(p.streakCount).toBe(1);
  });

  it("applyCheckIn after gap resets to 1", () => {
    let p = emptyProgress("crypto");
    p = applyCheckIn(p, new Date(2026, 11, 5, 12));
    p = applyCheckIn(p, new Date(2026, 11, 8, 12));
    expect(p.streakCount).toBe(1);
  });
});

it("combines consecutive days across tracks without counting the same date twice", () => {
  const crypto = applyCheckIn(emptyProgress("crypto"), new Date(2026, 11, 7, 12));
  const finance = applyCheckIn(emptyProgress("finance"), new Date(2026, 11, 8, 12));
  const cryptoToday = applyCheckIn(crypto, new Date(2026, 11, 9, 12));
  expect(combinedStreak([cryptoToday, finance], new Date(2026, 11, 9, 12))).toBe(3);
  const financeToday = applyCheckIn(finance, new Date(2026, 11, 9, 12));
  expect(combinedStreak([cryptoToday, financeToday], new Date(2026, 11, 9, 12))).toBe(3);
  expect(combinedStreak([cryptoToday, financeToday], new Date(2026, 11, 11, 12))).toBe(0);
});
