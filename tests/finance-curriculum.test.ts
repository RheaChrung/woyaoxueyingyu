import { expect, it } from "vitest";
import { getLesson, getNode, getPath, getTerms } from "@/lib/curriculum";
import { generateExercises } from "@/lib/exercises/generate";
import { learnedTerms } from "@/lib/exercises/review";
import { emptyProgress } from "@/lib/progress";

it("publishes the complete finance path with unique words and contextual questions", () => {
  const path = getPath("finance");
  const terms = getTerms("finance");
  expect(path.units).toHaveLength(23);
  expect(path.nodes).toHaveLength(56);
  expect(terms).toHaveLength(560);
  expect(path.units[0].nodeIds).toHaveLength(5);
  expect(path.nodes.slice(0, 6).map(node => [node.id, node.index])).toEqual([
    ["finance-node-1", 1], ["finance-node-2", 2], ["finance-node-3", 3],
    ["finance-node-19", 4], ["finance-node-20", 5], ["finance-node-4", 6],
  ]);
  const introduced = new Set<string>();
  for (const node of path.nodes) {
    const lesson = getLesson(node.lessonId!)!;
    expect(getNode(node.id)).toBe(node);
    expect(lesson.termIds).toHaveLength(10);
    for (const term of lesson.termIds) {
      expect(introduced.has(term)).toBe(false);
      introduced.add(term);
    }
    const exercises = generateExercises(lesson, () => 0.5);
    expect(exercises).toHaveLength(12);
    expect(exercises.at(-1)).toMatchObject({ kind: "scenario", story: lesson.exercisePlan.at(-1)?.context });
    for (const exercise of exercises) {
      if (exercise.kind !== "match_pairs") expect(introduced.has(exercise.termId)).toBe(true);
      else expect(exercise.pairs.every(pair => introduced.has(pair.termId))).toBe(true);
    }
  }
  expect(introduced).toEqual(new Set(terms.map(term => term.id)));
  expect(learnedTerms({ ...emptyProgress("finance"), completedNodeIds: [path.nodes[0].id] }).size).toBe(10);
});
