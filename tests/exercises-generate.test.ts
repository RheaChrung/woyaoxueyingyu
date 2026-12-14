import { describe, it, expect } from "vitest";
import { generateExercises } from "@/lib/exercises/generate";
import { getLesson } from "@/lib/curriculum";
import lessonsJson from "@/data/crypto/lessons.json";
import type { Lesson } from "@/lib/types";

describe("generateExercises", () => {
  it("builds one exercise per plan item for lesson-01", () => {
    const lesson = getLesson("lesson-01");
    expect(lesson).toBeTruthy();
    const ex = generateExercises(lesson!, () => 0.1);
    expect(ex.length).toBe(lesson!.exercisePlan.length);
    expect(ex[0].kind).toBe(lesson!.exercisePlan[0].kind);
  });

  it("choose_meaning has 4 options including answer", () => {
    const lesson = getLesson("lesson-01")!;
    const ex = generateExercises(lesson, () => 0.2).find((e) => e.kind === "choose_meaning");
    expect(ex?.kind).toBe("choose_meaning");
    if (ex?.kind === "choose_meaning") {
      expect(ex.options).toHaveLength(4);
      expect(ex.options).toContain(ex.answer);
    }
  });
});

const allLessons = lessonsJson as Lesson[];

function seededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe("generateExercises across all lessons", () => {
  const rngs = [() => 0, () => 0.5, () => 0.999999, seededRng(1), seededRng(7)];

  it("mirrors plan kinds and gives unique ids in every lesson", () => {
    for (const lesson of allLessons) {
      const ex = generateExercises(lesson, seededRng(3));
      expect(ex.map((e) => e.kind)).toEqual(lesson.exercisePlan.map((p) => p.kind === "spell" || p.kind === "fill_blank" ? "scenario" : p.kind));
      expect(ex.every(e => e.kind !== "spell" && e.kind !== "fill_blank")).toBe(true);
      expect(new Set(ex.map((e) => e.id)).size).toBe(ex.length);
    }
  });

  it("choose_meaning and scenario always have 4 distinct options including the answer", () => {
    for (const rng of rngs) {
      for (const lesson of allLessons) {
        for (const e of generateExercises(lesson, rng)) {
          if (e.kind === "choose_meaning" || e.kind === "scenario") {
            expect(e.options).toHaveLength(4);
            expect(new Set(e.options).size).toBe(4);
            expect(e.options).toContain(e.answer);
          }
        }
      }
    }
  });

  it("scenario options are English terms (no Chinese distractors)", () => {
    for (const lesson of allLessons) {
      for (const e of generateExercises(lesson, seededRng(9))) {
        if (e.kind === "scenario") {
          for (const o of e.options) expect(o).not.toMatch(/[\u4e00-\u9fff]/);
        }
      }
    }
  });

  it("match_pairs uses the plan termIds", () => {
    const lesson = getLesson("lesson-02")!;
    const plan = lesson.exercisePlan.find((p) => p.kind === "match_pairs")!;
    const e = generateExercises(lesson, seededRng(2)).find((x) => x.kind === "match_pairs");
    expect(e?.kind).toBe("match_pairs");
    if (e?.kind === "match_pairs") {
      expect(e.pairs.map((p) => p.termId)).toEqual(plan.termIds);
      expect(e.pairs.every((p) => p.left && p.right)).toBe(true);
    }
  });

  it("is deterministic with the same rng", () => {
    const lesson = allLessons[5];
    expect(generateExercises(lesson, seededRng(42))).toEqual(
      generateExercises(lesson, seededRng(42)),
    );
  });

  it("fill_blank has a blank and an English answer; spell prompts in Chinese", () => {
    for (const e of generateExercises(allLessons[0], seededRng(4))) {
      if (e.kind === "fill_blank") {
        expect(e.sentence).toContain("____");
        expect(e.answer).toMatch(/[A-Za-z]/);
      }
      if (e.kind === "spell") expect(e.promptZh).toMatch(/[\u4e00-\u9fff]/);
    }
  });
});
