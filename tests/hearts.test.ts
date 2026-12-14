import { describe, it, expect } from "vitest";
import { loseHeart, isOutOfHearts, refillHearts, refillHeartsIfNewDay } from "@/lib/hearts";
import { emptyProgress } from "@/lib/progress";
import { MAX_HEARTS } from "@/lib/types";

describe("hearts", () => {
  it("loseHeart decrements to zero floor", () => {
    let p = emptyProgress("crypto");
    for (let i = 0; i < 10; i++) p = loseHeart(p);
    expect(p.hearts).toBe(0);
    expect(isOutOfHearts(p)).toBe(true);
  });

  it("refillHearts restores max", () => {
    let p = loseHeart(emptyProgress("crypto"));
    p = refillHearts(p);
    expect(p.hearts).toBe(MAX_HEARTS);
  });
});

describe("loseHeart stamps heartsDate", () => {
  it("records the day hearts were lost", () => {
    const p = loseHeart(emptyProgress("crypto"), new Date(2026, 11, 8, 10));
    expect(p.hearts).toBe(MAX_HEARTS - 1);
    expect(p.heartsDate).toBe("2026-12-08");
  });
});

describe("refillHeartsIfNewDay", () => {
  it("refills next day when hearts were lost yesterday", () => {
    const p = { ...emptyProgress("crypto"), hearts: 0, heartsDate: "2026-12-07" };
    const r = refillHeartsIfNewDay(p, new Date(2026, 11, 8, 9));
    expect(r.hearts).toBe(MAX_HEARTS);
    expect(r.heartsDate).toBe("2026-12-08");
  });

  it("does not refill on the same day", () => {
    const p = { ...emptyProgress("crypto"), hearts: 0, heartsDate: "2026-12-08" };
    expect(refillHeartsIfNewDay(p, new Date(2026, 11, 8, 23)).hearts).toBe(0);
  });

  it("legacy save without heartsDate falls back to lastActiveDate", () => {
    const p = { ...emptyProgress("crypto"), hearts: 1, lastActiveDate: "2026-12-06" };
    delete (p as { heartsDate?: string | null }).heartsDate;
    expect(refillHeartsIfNewDay(p, new Date(2026, 11, 8, 9)).hearts).toBe(MAX_HEARTS);
  });

  it("no dates at all: leaves hearts unchanged", () => {
    const p = { ...emptyProgress("crypto"), hearts: 2 };
    expect(refillHeartsIfNewDay(p, new Date(2026, 11, 8, 9)).hearts).toBe(2);
  });

  it("full hearts: returns same object", () => {
    const p = emptyProgress("crypto");
    expect(refillHeartsIfNewDay(p, new Date(2026, 11, 8))).toBe(p);
  });
});
