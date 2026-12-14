import { expect, it } from "vitest";
import { emptyProgress, inspectProgress, keyFor, saveProgress } from "@/lib/progress";
import { completeReview, redeemHeart, spendableXp } from "@/lib/rewards";

it("redeems one heart at a time from earned XP while retaining XP earned in the progress record", () => {
  const progress = { ...emptyProgress("crypto"), hearts: 0, xp: 65 };
  const once = redeemHeart(progress, "2026-12-09")!;
  expect(once).toMatchObject({ hearts: 1, xp: 65, spentXp: 30, heartsDate: "2026-12-09" });
  const twice = redeemHeart(once, "2026-12-09")!;
  expect(spendableXp(twice)).toBe(5);
  expect(redeemHeart(twice, "2026-12-09")).toBeNull();
  expect(redeemHeart({ ...progress, hearts: 5 }, "2026-12-09")).toBeNull();
  localStorage.removeItem(keyFor("crypto"));
  saveProgress(twice, localStorage);
  expect(inspectProgress("crypto", localStorage).progress.spentXp).toBe(60);
  localStorage.removeItem(keyFor("crypto"));
});

it("awards a heart and a star for review without spending XP or exceeding five hearts", () => {
  const progress = { ...emptyProgress("crypto"), xp: 86, spentXp: 60, hearts: 0 };
  const reviewed = completeReview(progress, "2026-12-09");
  expect(reviewed).toMatchObject({ hearts: 1, reviewStars: 1, spentXp: 60, xp: 86, heartsDate: "2026-12-09" });
  expect(completeReview({ ...reviewed, hearts: 5 }, "2026-12-09")).toMatchObject({ hearts: 5, reviewStars: 2 });
});
