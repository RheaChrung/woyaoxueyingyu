import { expect, it } from "vitest";
import { getLesson, getTerms } from "@/lib/curriculum";
import { generateReview, learnedTerms } from "@/lib/exercises/review";
import { emptyProgress } from "@/lib/progress";

it("changes the review format and keeps every option within learned vocabulary", () => {
  const lesson = getLesson("lesson-03")!;
  const seen = lesson.termIds.slice(0, 2);
  const known = learnedTerms({ ...emptyProgress("crypto"), seenTermIds: seen });
  const terms = getTerms("crypto");
  const review = generateReview(lesson, terms, known, () => 0.25);
  const english = terms.filter(term => known.has(term.id)).map(term => term.en);
  expect(review).toHaveLength(2);
  for (const exercise of review) {
    if (exercise.kind !== "scenario") throw Error("Expected Chinese-to-English review");
    expect(known.has(exercise.termId)).toBe(true);
    expect(exercise.options.every(option => english.includes(option))).toBe(true);
    expect(exercise.story).toContain(terms.find(term => term.id === exercise.termId)!.zh);
  }
  expect(generateReview(lesson, terms, new Set())).toEqual([]);
});

it("includes a previous mistake among the short review even if it is from another lesson", () => {
  const lesson = getLesson("lesson-03")!;
  const wrong = getLesson("lesson-01")!.termIds[0];
  const known = new Set([...lesson.termIds, wrong]);
  const review = generateReview(lesson, getTerms("crypto"), known, () => 0.25, [wrong]);
  expect(review).toHaveLength(6);
  expect(review.some(exercise => "termId" in exercise && exercise.termId === wrong)).toBe(true);
});
