import { describe, it, expect } from "vitest";
import { xpForLesson, applyXp } from "@/lib/xp";
import { emptyProgress } from "@/lib/progress";

describe("xp", () => {
  it("awards base plus correct plus perfect bonus", () => {
    expect(xpForLesson({ correct: 10, total: 10, perfect: true })).toBe(10 + 10 + 5);
    expect(xpForLesson({ correct: 8, total: 10, perfect: false })).toBe(10 + 8);
  });

  it("applyXp adds to progress", () => {
    const p = applyXp(emptyProgress("crypto"), 25);
    expect(p.xp).toBe(25);
  });
});
