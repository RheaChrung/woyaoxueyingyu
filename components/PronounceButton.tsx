"use client";

import { useEffect, useState } from "react";

export function PronounceButton({ word, onPlay }: { word: string; onPlay: (word: string) => void }) {
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    setAvailable("speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
  }, []);
  if (!available) return null;
  return <button type="button" className="pronounce-button" aria-label={"听 " + word + " 的读音"} onClick={() => onPlay(word)}>
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" stroke="#171612" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path fill="#ffdd26" d="M4 11h5l6-5v16l-6-5H4Z" />
      <path d="M18 10q4 4 0 8m3-11q7 7 0 14" />
    </svg>
  </button>;
}
