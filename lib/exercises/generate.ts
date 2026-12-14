import { getTermById, getTerms } from "@/lib/curriculum";
import type { Lesson, Term } from "@/lib/types";
import type { Exercise } from "@/lib/exercises/types";

const OPTION_COUNT = 4;

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.max(0, Math.floor(rng() * (i + 1))));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function requireTerm(termId: string, terms?: Term[]): Term {
  const term = terms ? terms.find(t => t.id === termId) : getTermById(termId);
  if (!term) throw new Error(`Missing term ${termId}`);
  return term;
}

/** Pick `count` distinct distractor labels (by `field`) from the term's track, excluding the answer. */
function distractors(
  term: Term,
  field: "zh" | "en",
  rng: () => number,
  count: number,
  terms?: Term[],
): string[] {
  const seen = new Set<string>([term[field].trim().toLowerCase()]);
  const pool: string[] = [];
  for (const t of shuffle(terms ?? getTerms(term.track), rng)) {
    if (t.id === term.id) continue;
    const value = t[field];
    const key = value.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    pool.push(value);
  }
  return pool.slice(0, count);
}

function buildOptions(term: Term, field: "zh" | "en", rng: () => number, terms?: Term[]): string[] {
  const answer = term[field];
  return shuffle(
    [answer, ...distractors(term, field, rng, OPTION_COUNT - 1, terms)],
    rng,
  );
}

export function generateExercises(
  lesson: Lesson,
  rng: () => number = Math.random,
  terms?: Term[],
): Exercise[] {
  return lesson.exercisePlan.map((item, idx): Exercise => {
    const id = `${lesson.id}-ex-${idx + 1}`;

    if (item.kind === "match_pairs") {
      const ids =
        item.termIds && item.termIds.length > 0
          ? item.termIds
          : lesson.termIds.slice(0, 3);
      const pairs = ids.map((tid) => {
        const t = requireTerm(tid, terms);
        return { left: t.en, right: t.zh, termId: tid };
      });
      return { id, kind: "match_pairs", pairs };
    }

    const termId = item.termId ?? lesson.termIds[0];
    const term = requireTerm(termId, terms);

    switch (item.kind) {
      case "choose_meaning":
        return {
          id,
          kind: "choose_meaning",
          termId,
          prompt: `「${term.en}」是什么意思？`,
          options: buildOptions(term, "zh", rng, terms),
          answer: term.zh,
        };
      case "fill_blank":
      case "spell":
        return {
          id, kind: "scenario", termId,
          story: `「${term.zh}」对应哪个英文术语？`,
          options: buildOptions(term, "en", rng, terms), answer: term.en,
        };
      case "scenario":
        return {
          id,
          kind: "scenario",
          termId,
          story: item.context ?? `群里有人说：「兄弟懂不懂 ${term.zh}？」你应该接哪个词最像懂王？`,
          options: buildOptions(term, "en", rng, terms),
          answer: term.en,
        };
    }
  });
}
