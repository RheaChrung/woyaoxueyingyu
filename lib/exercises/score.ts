import type { Exercise } from "@/lib/exercises/types";

function norm(s: string): string {
  return s.trim().toLowerCase();
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function scoreAnswer(
  exercise: Exercise,
  input: unknown,
): { correct: boolean } {
  switch (exercise.kind) {
    case "choose_meaning":
    case "scenario":
      return {
        correct: typeof input === "string" && input === exercise.answer,
      };
    case "fill_blank":
    case "spell":
      return {
        correct:
          typeof input === "string" && norm(input) === norm(exercise.answer),
      };
    case "match_pairs": {
      if (!isRecord(input)) return { correct: false };
      const map = input;
      return {
        correct: exercise.pairs.every((p) => map[p.left] === p.right),
      };
    }
  }
}
