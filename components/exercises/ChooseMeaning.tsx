"use client";

import { PronounceButton } from "@/components/PronounceButton";
import type { Exercise } from "@/lib/exercises/types";

export function ChooseMeaning({ exercise, onAnswer, correctChoice, wrongChoices, locked, onPronounce }: {
  exercise: Extract<Exercise, { kind: "choose_meaning" | "scenario" }>;
  onAnswer: (value: string) => void;
  correctChoice?: unknown;
  wrongChoices: string[];
  locked: boolean;
  onPronounce: (word: string) => void;
}) {
  return <div className="flex flex-col gap-4">
    <h2 className="text-xl font-black leading-snug">{exercise.kind === "choose_meaning" ? exercise.prompt : exercise.story}</h2>
    <div className="grid gap-3">{exercise.options.map((option, index) => {
      const correct = correctChoice === option;
      const wrong = wrongChoices.includes(option);
      return <div className="pronounce-option-row" key={option}><button type="button" className={["answer-option", correct ? "answer-correct" : wrong ? "answer-wrong" : ""].join(" ")}
        disabled={locked || wrong} onClick={() => onAnswer(option)}>
        <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
        <span className="answer-copy">{option}</span>
        <span className="answer-face" aria-hidden="true">{correct ? "✓" : wrong ? "×" : ["◕", "◡", "◉", "⌐"][index]}</span>
      </button>{exercise.kind === "scenario" && <PronounceButton word={option} onPlay={onPronounce} />}</div>;
    })}</div>
  </div>;
}
