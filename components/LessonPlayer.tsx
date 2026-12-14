"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { LessonShell } from "@/components/LessonShell";
import { LessonSummary } from "@/components/LessonSummary";
import { getTrack } from "@/lib/tracks";
import { getLesson, getNode, getPath, getTermById, getTerms } from "@/lib/curriculum";
import { generateReview, learnedTerms } from "@/lib/exercises/review";
import { generateExercises } from "@/lib/exercises/generate";
import { stopPronunciation } from "@/lib/pronunciation";
import { playAnswerSound } from "@/lib/answerSound";
import { HeartsOut } from "@/components/HeartsOut";
import { scoreAnswer } from "@/lib/exercises/score";
import { isOutOfHearts, loseHeart, refillHeartsIfNewDay } from "@/lib/hearts";
import {
  addWrongTerm,
  loadProgress,
  markNodeComplete,
  saveHeartProgress,
  saveProgress,
} from "@/lib/progress";
import { completeReview } from "@/lib/rewards";
import { celebrationMilestone } from "@/lib/streakMilestones";
import { studyProgress } from "@/lib/studyProgress";
import { applyCheckIn, combinedStreak, toDateString } from "@/lib/streak";
import { canEnterUnitLesson } from "@/lib/unitUnlock";
import { markLessonEntry, hasLessonEntry, hasQuietLessonOpening } from "@/lib/lessonEntry";
import { syncLearnerXp } from "@/lib/social";
import { applyXp, xpForLesson } from "@/lib/xp";
import type { Progress, TrackId, Lesson, Term, PathNode } from "@/lib/types";

export function LessonPlayer({ review = false }: { review?: boolean }) {
  const { nodeId, trackId } = useParams<{ nodeId: string; trackId: string }>();
  return <LessonAttempt key={trackId + "/" + nodeId} review={review} />;
}

function LessonAttempt({ review }: { review: boolean }) {
  const params = useParams<{ trackId: string; nodeId: string }>();
  const router = useRouter();
  const trackId = params.trackId as TrackId;
  const [node, setNode] = useState<PathNode | undefined>(() => getNode(params.nodeId));
  const [lesson, setLesson] = useState<Lesson | undefined>(() => { const n = getNode(params.nodeId); return n?.lessonId ? getLesson(n.lessonId) : undefined; });
  const [terms, setTerms] = useState<Term[] | undefined>();
  const [curriculumReady, setCurriculumReady] = useState(false);
  useEffect(() => { let alive = true; Promise.all([fetch(`/api/tracks/${trackId}/path`).then(r => { if (!r.ok) throw Error(); return r.json(); }), fetch(`/api/tracks/${trackId}/terms`).then(r => { if (!r.ok) throw Error(); return r.json(); })]).then(async ([path, data]) => { const found = path.nodes.find((n: PathNode) => n.id === params.nodeId); if (!found?.lessonId) return; const response = await fetch(`/api/lessons/${found.lessonId}`); if (!response.ok) return; const loaded = await response.json(); if (alive) { setNode(found); setLesson(loaded); setTerms(data); } }).catch(() => {}).finally(() => { if (alive) setCurriculumReady(true); }); return () => { alive = false; }; }, [trackId, params.nodeId]);
  const [attempt, setAttempt] = useState(0);
  const [reviewSource, setReviewSource] = useState<{ known: Set<string>; wrongIds: string[] } | null>(null);
  const exercises = useMemo(() => {
    if (!lesson) return [];
    if (!review) return generateExercises(lesson, Math.random, terms);
    return reviewSource ? generateReview(lesson, terms ?? getTerms(trackId), reviewSource.known, Math.random, reviewSource.wrongIds) : [];
  }, [lesson, terms, attempt, review, reviewSource, trackId]);

  const [feedback, setFeedback] = useState<{ correct: boolean; selected: unknown } | null>(null);
  const [wrongChoices, setWrongChoices] = useState<string[]>([]);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (advanceTimer.current !== null) clearTimeout(advanceTimer.current); }, []);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [phase, setPhase] = useState<"play" | "summary" | "out">("play");
  const [celebration, setCelebration] = useState<number>();
  const [earnedStars, setEarnedStars] = useState(0);
  const [reviewHeart, setReviewHeart] = useState(false);
  const [xpGained, setXpGained] = useState(0);

  useEffect(() => {
    if (!node || !lesson || node.locked || !getPath(trackId).nodes.some(candidate => candidate.id === node.id)) {
      router.replace(`/learn/${trackId}`);
      return;
    }
    // Mid-lesson refresh does not resume: go back to the path (MVP simple).
    if (!hasLessonEntry(node.id)) {
      router.replace(`/learn/${trackId}`);
      return;
    }
    const now = new Date();
    const loaded = loadProgress(trackId);
    if (!canEnterUnitLesson(node, getPath(trackId).units, loaded.completedNodeIds)) {
      router.replace(`/learn/${trackId}`);
      return;
    }
    const p = refillHeartsIfNewDay(loaded, now);
    if (p !== loaded) saveProgress(p);
    setProgress(p);
    if (review) setReviewSource({ known: learnedTerms(p), wrongIds: p.wrongTermIds });
    if (!review && isOutOfHearts(p)) setPhase("out");
  }, [node, lesson, trackId, router, review]);

  if (!curriculumReady || !progress || !lesson || (review && !reviewSource)) {
    return <main className="p-6">加载中…</main>;
  }

  if (phase === "out" && node) {
    const candidates = [progress, ...studyProgress(progress).filter(track => track.trackId !== trackId)];
    const source = candidates.find(track => learnedTerms(track).size > 0);
    const sourcePath = source && getPath(source.trackId);
    const available = source && sourcePath?.nodes.filter(candidate =>
      canEnterUnitLesson(candidate, sourcePath.units, source.completedNodeIds),
    );
    const reviewNodeId = available?.slice().reverse().find(candidate => source?.completedNodeIds.includes(candidate.id))?.id
      ?? available?.[0]?.id;
    return <HeartsOut trackId={trackId} reviewTrackId={source?.trackId} reviewNodeId={reviewNodeId} attemptFailed={feedback?.correct === false} />;
  }

  if (review && exercises.length === 0) return <HeartsOut trackId={trackId} />;

  if (phase === "summary") {
    const path = getPath(trackId);
    const next = path.nodes.find(candidate => candidate.index === (node?.index ?? 0) + 1);
    const nextNode = earnedStars > 0 && next && canEnterUnitLesson(next, path.units, progress.completedNodeIds) ? next : undefined;
    return (
      <LessonSummary
        trackId={trackId}
        xpGained={xpGained}
        correct={correctCount}
        total={exercises.length}
        wrongTerms={wrongIds.flatMap(id => { const term = getTermById(id); return term ? [term] : []; })}
        onRetry={() => {
          setAttempt(value => value + 1);
          setIdx(0);
          setCorrectCount(0);
          setWrongIds([]);
          setWrongChoices([]);
          setFeedback(null);
          setPhase("play");
        }}
        nextHref={nextNode ? `/lesson/${trackId}/${nextNode.id}` : undefined}
        onNext={nextNode ? () => markLessonEntry(nextNode.id) : undefined}
        celebration={celebration}
        onCelebrationClose={() => setCelebration(undefined)}
        stars={earnedStars}
        reviewHeart={reviewHeart}
        reviewHearts={progress?.hearts}
        reviewTotal={review ? progress.reviewStars ?? 0 : undefined}
      />
    );
  }

  const exercise = exercises[idx];

  function recordCheckInResult(before: Progress, after: Progress, now: Date) {
    const previous = combinedStreak(studyProgress(before), now);
    const current = combinedStreak(studyProgress(after), now);
    if (celebrationMilestone(previous, current)) setCelebration(current);
  }

  function finish(nextProgress: Progress, correct: number) {
    const now = new Date();
    if (review) {
      nextProgress = { ...nextProgress, hearts: loadProgress(trackId).hearts };
      const updated = applyCheckIn(completeReview(nextProgress, toDateString(now)), now);
      recordCheckInResult(nextProgress, updated, now);
      setReviewHeart(updated.hearts > nextProgress.hearts);
      saveHeartProgress(updated);
      setProgress(updated);
      setPhase("summary");
      return;
    }
    if (correct === 0) {
      setEarnedStars(0);
      setXpGained(0);
      setPhase("summary");
      return;
    }
    const perfect = correct === exercises.length && nextProgress.hearts > 0;
    const gained = xpForLesson({
      correct,
      total: exercises.length,
      perfect,
    });
    let p = applyXp(nextProgress, gained);
    p = applyCheckIn(p, now);
    recordCheckInResult(nextProgress, p, now);
    const stars = perfect ? 3 : correct / exercises.length >= 0.8 ? 2 : 1;
    if (node) p = markNodeComplete(p, node.id, stars);
    setEarnedStars(stars);
    saveProgress(p);
    setProgress(p);
    setXpGained(gained);
    syncLearnerXp(p);
    setPhase("summary");
  }

  function handleAnswer(value: unknown) {
    if (advanceTimer.current !== null || !progress || (typeof value === "string" && wrongChoices.includes(value))) return;
    const { correct } = scoreAnswer(exercise, value);
    const seen = exercise.kind === "match_pairs" ? exercise.pairs.map(pair => pair.termId) : [exercise.termId];
    const hasNewTerms = !review && seen.some(id => !progress.seenTermIds?.includes(id));
    const attemptProgress = hasNewTerms ? { ...progress, seenTermIds: [...new Set([...(progress.seenTermIds ?? []), ...seen])] } : progress;
    if (hasNewTerms && correct) {
      saveProgress(attemptProgress);
      setProgress(attemptProgress);
    }
    stopPronunciation();
    playAnswerSound(correct);
    setFeedback({ correct, selected: value });
    if (!correct) {
      if (typeof value === "string") setWrongChoices(choices => [...choices, value]);
      const latest = loadProgress(trackId);
      let next = review ? progress : loseHeart({ ...attemptProgress, hearts: latest.hearts });
      const termIds = exercise.kind === "match_pairs" ? exercise.pairs.filter(pair => !value || typeof value !== "object" || (value as Record<string, unknown>)[pair.left] !== pair.right).map(pair => pair.termId) : [exercise.termId];
      for (const id of termIds) {
        next = addWrongTerm(next, id);
        setWrongIds(ids => ids.includes(id) ? ids : [...ids, id]);
      }
      if (review) saveProgress(next);
      else saveHeartProgress(next);
      setProgress(next);
      if (!review && isOutOfHearts(next)) {
        advanceTimer.current = setTimeout(() => {
          advanceTimer.current = null;
          setPhase("out");
        }, 500);
      }
      return;
    }
    const firstTry = feedback?.correct !== false;
    const score = correctCount + Number(firstTry);
    advanceTimer.current = setTimeout(() => {
      advanceTimer.current = null;
      setFeedback(null);
      setWrongChoices([]);
      setCorrectCount(score);
      if (idx + 1 >= exercises.length) finish(attemptProgress, score);
      else setIdx(idx + 1);
    }, 550);
  }
  return (
    <LessonShell
      exitHref={`/learn/${trackId}`}
      hearts={progress.hearts}
      review={review}
      skipAutoRead={idx === 0 && attempt === 0 && hasQuietLessonOpening(params.nodeId)}
      spokenTerm={exercise.kind === "choose_meaning" ? getTermById(exercise.termId)?.en : undefined}
      trackLabel={getTrack(trackId)?.name ?? "术语"}
      unitLabel={`Unit ${node?.unitId.split("-").at(-1) ?? "1"}`}
      index={idx}
      total={exercises.length}
      exercise={exercise}
      onAnswer={handleAnswer}
      feedback={feedback}
      wrongChoices={wrongChoices}
      locked={feedback?.correct === true || (!review && progress.hearts === 0)}
    />
  );
}
