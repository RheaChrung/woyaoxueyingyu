"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PathView } from "@/components/PathView";
import { ResetBanner } from "@/components/ResetBanner";
import { TopBar } from "@/components/TopBar";
import { refillHeartsIfNewDay } from "@/lib/hearts";
import { inspectProgress, resetProgress, saveProgress, syncProgressFromServer } from "@/lib/progress";
import { getTrack } from "@/lib/tracks";
import type { Progress, TrackId } from "@/lib/types";

export default function LearnPage() {
  const { trackId: routeTrack } = useParams<{ trackId: string }>();
  const router = useRouter();
  const trackId = routeTrack as TrackId;
  const track = getTrack(trackId);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [corrupted, setCorrupted] = useState(false);

  useEffect(() => {
    if (!track?.available) {
      router.replace("/tracks");
      return;
    }
    let active = true;
    const { progress: loaded, corrupted: bad } = inspectProgress(trackId);
    setCorrupted(bad);
    if (bad) setProgress(refillHeartsIfNewDay(loaded, new Date()));
    else void syncProgressFromServer(trackId).then(progress => {
      if (!active) return;
      const current = refillHeartsIfNewDay(progress, new Date());
      if (current !== progress) saveProgress(current);
      setProgress(current);
    });
    return () => { active = false; };
  }, [trackId, track, router]);

  if (!progress || progress.trackId !== trackId) {
    return <main className="bg-brand-paper p-6 font-bold">加载中…</main>;
  }

  function reset() {
    setProgress(resetProgress(trackId));
    setCorrupted(false);
  }

  return <main className="min-h-screen bg-brand-paper">
    <TopBar progress={progress} />
    {corrupted && <ResetBanner onReset={reset} onDismiss={() => setCorrupted(false)} />}
    <PathView trackId={trackId} progress={progress} onProgress={setProgress} />
    <button type="button" className="fixed bottom-24 right-3 z-30 rounded-ugly border-2 border-brand-ink bg-brand-card px-2 py-1 text-xs font-bold shadow-hard-sm opacity-80 hover:opacity-100"
      onClick={() => {
        if (window.confirm("重置本赛道的全部进度（XP / 连胜 / 关卡 / 心）？")) reset();
      }}>
      重置进度
    </button>
  </main>;
}
