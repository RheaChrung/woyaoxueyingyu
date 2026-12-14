import { getLesson, getNode } from "@/lib/curriculum";
import type { ExercisePlanItem, Lesson, Progress, Term } from "@/lib/types";
import { generateExercises } from "@/lib/exercises/generate";

export function learnedTerms(progress: Progress): Set<string> {
  const learned = new Set(progress.seenTermIds);
  for (const id of progress.completedNodeIds) {
    const lessonId = getNode(id)?.lessonId;
    if (!lessonId) continue;
    for (const termId of getLesson(lessonId)?.termIds ?? []) learned.add(termId);
  }
  return learned;
}

const REVIEW_WORD_COUNT = 5;

function shuffled<T>(items: T[], rng: () => number) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rng() * (i + 1)));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function generateReview(
  lesson: Lesson,
  terms: Term[],
  known: Set<string>,
  rng = Math.random,
  wrongIds: string[] = [],
) {
  const pool = terms.filter(term => known.has(term.id));
  const wrong = new Set(wrongIds);
  const picked = new Set(shuffled(pool.filter(term => wrong.has(term.id)), rng)
    .slice(0, 3).map(term => term.id));
  const inLesson = new Set(lesson.termIds);
  const freshOrder = shuffled(pool, rng);
  for (const group of [freshOrder.filter(term => inLesson.has(term.id)), freshOrder]) {
    for (const term of group) {
      if (picked.size >= REVIEW_WORD_COUNT) break;
      picked.add(term.id);
    }
  }

  const termIds = shuffled([...picked], rng);
  const exercisePlan: ExercisePlanItem[] = termIds.map((termId, index) => ({
    kind: index % 3 === 2 ? "choose_meaning" : "scenario",
    termId,
    context: "「" + pool.find(term => term.id === termId)!.zh + "」用英文怎么说？",
  }));
  const translations = new Set<string>();
  const pairIds = termIds.filter(id => {
    const zh = pool.find(term => term.id === id)!.zh;
    if (translations.has(zh)) return false;
    translations.add(zh);
    return true;
  }).slice(0, 3);
  if (pairIds.length === 3) exercisePlan.splice(2, 0, { kind: "match_pairs", termIds: pairIds });

  return generateExercises({ ...lesson, termIds, exercisePlan }, rng, pool);
}
