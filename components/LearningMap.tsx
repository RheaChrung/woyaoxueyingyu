"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TrackGlossary } from "@/components/TrackGlossary";
import type { TrackId } from "@/lib/types";
import { BottomNav, CollageHero } from "@/components/Collage";
import { FinanceSticker } from "@/components/art/FinanceStickers";
import { PathSticker } from "@/components/art/PathStickers";
import { getLesson, getPath, getTerms } from "@/lib/curriculum";
import { loadProgress } from "@/lib/progress";
import { visibleUnits } from "@/lib/unitUnlock";

const STICKERS = ["coin", "chain", "wallet", "chart", "pool", "frame", "gem", "vote", "flag", "pool", "book", "wallet"];
export function LearningMap({ trackId }: { trackId: TrackId }) {
  const { units, nodes } = getPath(trackId);
  const nodeById = new Map(nodes.map(node => [node.id, node]));
  const [completed, setCompleted] = useState<string[]>([]);
  const [reviewStars, setReviewStars] = useState(0);
  useEffect(() => {
    const progress = loadProgress(trackId);
    setCompleted(progress.completedNodeIds);
    setReviewStars(progress.reviewStars ?? 0);
  }, [trackId]);
  const done = new Set(completed);
  const unlocked = new Set(visibleUnits(units, completed).map(unit => unit.id));

  return <main className="app-shell">
    <CollageHero />
    <div className="side-page">
      <h2 className="side-page-title">{trackId === "ai" ? "AI 学习地图" : trackId === "finance" ? "金融学习地图" : "Crypto 学习地图"}</h2>
      <p className="map-summary">{units.length} 个单元 · {nodes.length} 节课 · {getTerms(trackId).length} 个术语{reviewStars > 0 && ` · ${reviewStars} 颗复习星`}</p>
      <TrackGlossary trackId={trackId} />
      <ol className="map-list">
        {units.map((unit, index) => {
          const count = unit.nodeIds.filter(id => done.has(id)).length;
          const open = unlocked.has(unit.id);
          const complete = count === unit.nodeIds.length;
          return <li key={unit.id} className="paper-panel map-unit">
            {trackId === "finance" ? <FinanceSticker unitIndex={index} /> : <PathSticker name={trackId === "ai" ? ["book", "chart", "quest", "gem", "talk", "shield"][index % 6] : STICKERS[index % STICKERS.length]} />}
            <div>
              <p className="map-unit-number">Unit {index + 1} · {unit.nodeIds.length} 课</p>
              <h3>{unit.title}</h3>
              <span className={`map-status ${open ? "map-open" : ""}`}>
                {complete ? "已完成" : open ? `已完成 ${count}/${unit.nodeIds.length} 课` : "完成上一单元后解锁"}
              </span>
              <details>
                <summary>看看学什么</summary>
                <ul>{unit.nodeIds.map(id => {
                  const lessonId = nodeById.get(id)?.lessonId;
                  return lessonId && <li key={id}>{getLesson(lessonId)?.title}</li>;
                })}</ul>
              </details>
              {open && <Link className="map-jump" href={`/learn/${trackId}#${unit.id}`}>{complete ? "返回复习" : "去学习"} →</Link>}
            </div>
          </li>;
        })}
      </ol>
    </div>
    <BottomNav trackId={trackId} />
  </main>;
}
