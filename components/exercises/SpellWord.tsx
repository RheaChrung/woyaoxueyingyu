"use client";
import { useState } from "react";
import type { Exercise } from "@/lib/exercises/types";

export function SpellWord({
  exercise,
  onAnswer,
}: {
  exercise: Extract<Exercise, { kind: "spell" }>;
  onAnswer: (value: string) => void;
}) {
  const [value, setValue] = useState("");
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-xl font-black">{exercise.promptZh}</h2>
      <input
        className="rounded-ugly border-[2.5px] border-brand-ink bg-brand-card px-3 py-3 font-bold shadow-hard-sm outline-none focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-dashed focus-visible:outline-brand-purple"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoCapitalize="off"
        autoCorrect="off"
      />
      <button type="button" className="ugly-button ugly-button-green w-full" onClick={() => onAnswer(value)}>
        提交
      </button>
    </div>
  );
}
