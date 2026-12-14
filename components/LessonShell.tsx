"use client";

import { useEffect, useState } from "react";
import { PronounceButton } from "@/components/PronounceButton";
import { autoReadEnabled, canPronounce, englishVoices, pronounce, pronounceQuestion, setAutoReadEnabled, stopPronunciation, selectedMode, selectedVoice, selectVoice } from "@/lib/pronunciation";
import { PathSticker } from "@/components/art/PathStickers";
import { CollageHero } from "@/components/Collage";
import { PuddingGirl, YellowDog } from "@/components/art/Mascots";
import type { Exercise } from "@/lib/exercises/types";
import { ChooseMeaning } from "@/components/exercises/ChooseMeaning";
import { FillBlank } from "@/components/exercises/FillBlank";
import { MatchPairs } from "@/components/exercises/MatchPairs";
import { SpellWord } from "@/components/exercises/SpellWord";

export function LessonShell({
  hearts,
  exitHref,
  unitLabel,
  trackLabel,
  spokenTerm,
  skipAutoRead = false,
  review = false,
  index,
  total,
  exercise,
  onAnswer,
  feedback,
  wrongChoices,
  locked,
}: {
  hearts: number;
  exitHref?: string;
  unitLabel: string;
  trackLabel: string;
  spokenTerm?: string;
  skipAutoRead?: boolean;
  review?: boolean;
  index: number;
  total: number;
  exercise: Exercise;
  onAnswer: (value: unknown) => void;
  feedback: { correct: boolean; selected: unknown } | null;
  wrongChoices: string[];
  locked: boolean;
}) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voice, setVoice] = useState("");
  useEffect(() => {
    if (!canPronounce()) return;
    const synth = window.speechSynthesis;
    const refresh = () => setVoices(englishVoices(true));
    refresh();
    setVoice(selectedVoice());
    synth.addEventListener("voiceschanged", refresh);
    return () => synth.removeEventListener("voiceschanged", refresh);
  }, []);
  const [sound, setSound] = useState<{ supported: boolean; automatic: boolean }>();
  useEffect(() => { setSound({ supported: canPronounce(), automatic: autoReadEnabled() }); }, []);
  useEffect(() => {
    if (!sound?.supported) return;
    if (sound.automatic && !skipAutoRead && spokenTerm) pronounceQuestion(spokenTerm);
    return stopPronunciation;
  }, [exercise.id, sound, spokenTerm, skipAutoRead]);

  function togglePronunciation() {
    if (!sound) return;
    const automatic = !sound.automatic;
    setAutoReadEnabled(automatic);
    setSound({ ...sound, automatic });
  }

  const mascotMood = feedback ? (feedback.correct ? "celebrate" : "sad") : "usual";
  const pct = ((index + 1) / total) * 100;
  return (
    <div className="app-shell lesson-page"><CollageHero hearts={hearts} exitHref={exitHref}/><div className="lesson-content"><div className="lesson-banner"><span className="lesson-flag"><PathSticker name="flag"/> {review ? "复习拿星" : unitLabel + " · " + trackLabel}</span><span>第 {index + 1}/{total} 题</span></div><div className="lesson-paper">
      <div className="flex items-center gap-3">
        <div
          className="question-progress flex-1"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
        >
          <div style={{ width: `${pct}%` }} />
        </div>
        {review ? <span className="stat-pill shrink-0">完成 +1 ★</span> : <span className="stat-pill lesson-heart shrink-0"><PathSticker name="heart"/> {hearts}</span>}
      </div>
      <div className="question-tools">
        <div className="question-mascot">{review ? <PuddingGirl mood={mascotMood} /> : <YellowDog mood={mascotMood} />}</div>
        <div className="question-tools-content">
          <div className="instant-feedback" role="status">
            {feedback?.correct && <span><i aria-hidden="true">✓</i> 对了！</span>}
            {feedback?.correct === false && <strong>错了！</strong>}
          </div>
      {sound?.supported && <div className="pronunciation-controls">
        <button className="pronounce-toggle" type="button" aria-pressed={sound.automatic} onClick={togglePronunciation}>自动朗读：{sound.automatic ? "开" : "关"}</button>
        {selectedMode() === "normal" && voices.length > 1 && <select className="pronounce-voice" aria-label="朗读嗓音" value={voice} onChange={event => {
          const value = event.target.value;
          setVoice(value);
          selectVoice(value);
          if (spokenTerm) pronounce(spokenTerm);
        }}><option value="">默认嗓音</option>{voices.map(item => <option key={item.voiceURI} value={item.voiceURI}>{item.name}</option>)}</select>}
        {spokenTerm && <PronounceButton word={spokenTerm} onPlay={pronounce} />}
      </div>}
        </div>
      </div>
      {(exercise.kind === "choose_meaning" || exercise.kind === "scenario") && (
        <ChooseMeaning exercise={exercise} onAnswer={onAnswer} correctChoice={feedback?.correct ? feedback.selected : undefined} wrongChoices={wrongChoices} locked={locked} onPronounce={pronounce} />
      )}
      <fieldset key={exercise.id} disabled={locked}>
        {exercise.kind === "match_pairs" && <MatchPairs exercise={exercise} onAnswer={onAnswer} onPronounce={pronounce} />}
        {exercise.kind === "fill_blank" && <FillBlank exercise={exercise} onAnswer={onAnswer} />}
        {exercise.kind === "spell" && <SpellWord exercise={exercise} onAnswer={onAnswer} />}
      </fieldset>
      {feedback?.correct === false && <div className="question-correction">
        <p>正确答案：{exercise.kind === "match_pairs"
          ? exercise.pairs.map(pair => `${pair.left} → ${pair.right}`).join(" · ")
          : exercise.answer}</p>
        <p>{review ? "再试一次" : "再试一次 · 这题不计分"}</p>
      </div>}</div></div><div className="lesson-wave" aria-hidden="true" /></div>
  );
}
