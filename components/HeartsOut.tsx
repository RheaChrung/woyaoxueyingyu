"use client";

import Link from "next/link";
import { CollageHero } from "@/components/Collage";
import { PuddingGirl, YellowDog } from "@/components/art/Mascots";
import { PathSticker } from "@/components/art/PathStickers";
import { getTrack } from "@/lib/tracks";
import type { TrackId } from "@/lib/types";
import { markLessonEntry } from "@/lib/lessonEntry";

export function HeartsOut({ trackId, reviewTrackId, reviewNodeId, attemptFailed = false }: { trackId: string; reviewTrackId?: TrackId; reviewNodeId?: string; attemptFailed?: boolean }) {
  return <main className="app-shell hearts-out-screen">
    <CollageHero hearts={0} exitHref={`/learn/${trackId}`} />
    <section className="hearts-out-card">
      <div className="heart-repair-art" aria-hidden="true">
        <PathSticker name="quest" className="repair-task" />
        {attemptFailed ? <YellowDog className="hearts-out-failed-dog" mood="knocked-out" /> : <PuddingGirl className="hearts-out-failed-dog" mood="sad" />}
        <span className="hearts-out-empty"><PathSticker name="heart" /> 0 / 5</span>
      </div>
      <h1>{attemptFailed ? "这课没过 · 0 星" : "心已耗尽"}</h1>
      <p>{attemptFailed ? "黄毛小狗被题目打趴了。做一轮复习就能补 1 颗心。" : "布丁女孩来帮忙！做一轮复习就能补 1 颗心。"}</p>
    </section>
    <div className="hearts-out-actions">
      {reviewNodeId && <Link href={`/review/${reviewTrackId ?? trackId}/${reviewNodeId}`} className="ugly-button review-start" onClick={() => markLessonEntry(reviewNodeId, false)}>
        <span aria-hidden="true">★</span> 复习一轮，拿 1 颗心{reviewTrackId && reviewTrackId !== trackId && ` · ${getTrack(reviewTrackId)?.name}`}
      </Link>}
      <Link href={`/learn/${trackId}`} className="ugly-button review-return">回路径</Link>
    </div>
  </main>;
}
