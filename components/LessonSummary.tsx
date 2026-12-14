"use client";

import { PronounceButton } from "@/components/PronounceButton";
import { pronounce } from "@/lib/pronunciation";

import Link from "next/link";
import { StreakCelebration } from "@/components/StreakCelebration";
import { PuddingGirl, YellowDog } from "@/components/art/Mascots";
import type { Term } from "@/lib/types";

const moods = ["knocked-out", "sad", "neutral", "celebrate"] as const;
const headings = ["这课没过", "一星，也算站住了", "两星，差一点满格", "三星！起飞！"];
const starShapes = [
  "m14 3 5 9 11-1-7 8 4 10-11-5-9 6 2-11-7-6 10-1Z",
  "m18 2 3 10 10 3-9 5 1 10-9-7-10 4 4-10-6-7 11 1Z",
  "m13 2 8 9 10-3-5 10 5 8-11-2-7 7-1-11-10-4 9-5Z",
];

function SketchStar({ index, earned }: { index: number; earned: boolean }) {
  return <svg viewBox="0 0 34 34" aria-hidden="true" fill={earned ? "#ffdb28" : "#e2d6bc"} stroke="#171612" strokeWidth="2" strokeLinejoin="round">
    <path d={starShapes[index]} />
    {earned && <path d="m11 13 3-5m-5 9 1-1" fill="none" stroke="#fff8ca" strokeWidth="2.2" strokeLinecap="round" />}
  </svg>;
}

export function LessonSummary({
  trackId, xpGained, correct, total, wrongTerms, stars, reviewTotal, reviewHeart, reviewHearts, celebration, onCelebrationClose, onRetry, nextHref, onNext,
}: {
  trackId: string;
  xpGained: number;
  correct: number;
  total: number;
  wrongTerms: Pick<Term, "id" | "en" | "zh">[];
  stars: number;
  reviewTotal?: number;
  reviewHeart?: boolean;
  reviewHearts?: number;
  celebration?: number;
  onCelebrationClose: () => void;
  onRetry: () => void;
  nextHref?: string;
  onNext?: () => void;
}) {
  if (reviewTotal !== undefined) return (
    <main className="app-shell review-complete">
      {celebration && <StreakCelebration days={celebration} onClose={onCelebrationClose} />}
      <PuddingGirl className="h-24 w-24" mood="wink" />
      <h1 className="cutout-title">复习完成！</h1>
      <div className="sketch-stars" aria-label="获得一颗复习星"><SketchStar index={0} earned /></div>
      <p>{reviewHeart ? `爱心 ${(reviewHearts ?? 1) - 1} → ${reviewHearts ?? 1} · 拿到 1 颗复习星！` : "爱心已满，拿到 1 颗复习星！"}</p>
      <p>累计 {reviewTotal} 颗复习星</p>
      <Link href={`/learn/${trackId}`} className="ugly-button ugly-button-green">回路径</Link>
    </main>
  );

  return (
    <main className="app-shell lesson-result">
      {celebration && <StreakCelebration days={celebration} onClose={onCelebrationClose} />}
      <div className={`result-dog result-dog-${stars}`}>{stars === 3 ? <PuddingGirl mood="starstruck" /> : <YellowDog mood={moods[stars]} />}</div>
      <h1 className="cutout-title">{headings[stars]}</h1>
      <div className="sketch-stars" role="img" aria-label={`本课获得 ${stars} 星`}>
        {starShapes.map((_, index) => <SketchStar key={index} index={index} earned={index < stars} />)}
      </div>
      <div className="result-stats"><span className="stat-pill">+{xpGained} XP</span><b>首次答对 {correct}/{total}</b></div>
      {wrongTerms.length > 0 && <section className="ugly-card result-mistakes">
        <h2>错题回顾</h2>
        <ul>{wrongTerms.map(term => <li key={term.id}><strong lang="en" className="vocab-pronounce">{term.en}<PronounceButton word={term.en} onPlay={pronounce} /></strong><span>{term.zh}</span></li>)}</ul>
      </section>}
      <nav className="result-actions" aria-label="结课操作">
        {nextHref
          ? <Link href={nextHref} onClick={onNext} className="ugly-button ugly-button-green">下一节课</Link>
          : <Link href={`/learn/${trackId}`} className="ugly-button ugly-button-green">回路径</Link>}
        <button type="button" className="ugly-button result-retry" onClick={onRetry}>重做本课</button>
        <Link href={`/learn/${trackId}`} className="ugly-button result-home">回首页</Link>
      </nav>
    </main>
  );
}
