"use client";
import { useMemo, useState } from "react";
import { PronounceButton } from "@/components/PronounceButton";
import type { Exercise } from "@/lib/exercises/types";

export function MatchPairs({
  exercise,
  onAnswer,
  onPronounce,
}: {
  exercise: Extract<Exercise, { kind: "match_pairs" }>;
  onPronounce: (word: string) => void;
  onAnswer: (value: Record<string, string>) => void;
}) {
  const rights = useMemo(
    () => [...exercise.pairs.map((p) => p.right)].sort(),
    [exercise.pairs],
  );
  const [map, setMap] = useState<Record<string, string>>({});
  const [activeLeft, setActiveLeft] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-black">把英文和中文配对</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          {exercise.pairs.map((p) => (
            <div className="pronounce-option-row" key={p.left}><button
              type="button"
              className={`answer-option !py-2 text-sm ${
                activeLeft === p.left ? "outline outline-3 outline-dashed outline-brand-purple" : ""
              }`}
              onClick={() => setActiveLeft(p.left)}
            >
              {p.left}
              {map[p.left] ? ` → ${map[p.left]}` : ""}
            </button><PronounceButton word={p.left} onPlay={onPronounce} /></div>
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {rights.map((r) => (
            <button
              key={r}
              type="button"
              className="answer-option !py-2 text-sm"
              onClick={() => {
                if (!activeLeft) return;
                const next = { ...map, [activeLeft]: r };
                setMap(next);
                setActiveLeft(null);
                if (Object.keys(next).length === exercise.pairs.length) {
                  onAnswer(next);
                  const correct = exercise.pairs.every(pair => next[pair.left] === pair.right);
                  if (!correct) setMap({});
                }
              }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
