import { describe, it, expect } from "vitest";
import { selectDebtorStage, getDebtorView } from "@/lib/debtor";
import { emptyProgress } from "@/lib/progress";

describe("debtor", () => {
  it("checked_in when studied today", () => {
    const p = { ...emptyProgress("crypto"), lastActiveDate: "2026-12-08" };
    expect(selectDebtorStage(p, new Date(2026, 11, 8, 15))).toBe("checked_in");
  });

  it("first open uses day_nudge or night_debt", () => {
    const p = emptyProgress("crypto");
    expect(selectDebtorStage(p, new Date(2026, 11, 8, 10))).toBe("day_nudge");
    expect(selectDebtorStage(p, new Date(2026, 11, 8, 21))).toBe("night_debt");
  });

  it("maps miss day thresholds", () => {
    const base = emptyProgress("crypto");
    expect(
      selectDebtorStage({ ...base, lastActiveDate: "2026-12-07" }, new Date(2026, 11, 8, 12)),
    ).toBe("miss_1");
    expect(
      selectDebtorStage({ ...base, lastActiveDate: "2026-12-06" }, new Date(2026, 11, 8, 12)),
    ).toBe("miss_2");
    expect(
      selectDebtorStage({ ...base, lastActiveDate: "2026-12-05" }, new Date(2026, 11, 8, 12)),
    ).toBe("miss_3");
    expect(
      selectDebtorStage({ ...base, lastActiveDate: "2026-12-03" }, new Date(2026, 11, 8, 12)),
    ).toBe("miss_5");
    expect(
      selectDebtorStage({ ...base, lastActiveDate: "2026-12-01" }, new Date(2026, 11, 8, 12)),
    ).toBe("miss_7");
    expect(
      selectDebtorStage({ ...base, lastActiveDate: "2026-10-01" }, new Date(2026, 11, 8, 12)),
    ).toBe("miss_long");
  });

  it("justReturned overrides", () => {
    const p = { ...emptyProgress("crypto"), lastActiveDate: "2026-10-01" };
    expect(selectDebtorStage(p, new Date(2026, 11, 8), { justReturned: true })).toBe("returned");
  });

  it("getDebtorView returns Chinese copy and mascot path", () => {
    const v = getDebtorView("miss_7");
    expect(v.headline).toContain("判决");
    expect(v.mascotSrc).toBe("/mascot/miss_7.svg");
    expect(v.showFullscreen).toBe(true);
    expect(getDebtorView("checked_in").showFullscreen).toBe(false);
  });
});
