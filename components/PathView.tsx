"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getTrack } from "@/lib/tracks";
import { getLesson, getPath, getTerms } from "@/lib/curriculum";
import type { PathNode, Progress, TrackId } from "@/lib/types";
import { LessonPreviewModal } from "@/components/LessonPreviewModal";
import { NodeCircle } from "@/components/NodeCircle";
import { Critter, BottomNav } from "@/components/Collage";
import { FinanceSticker } from "@/components/art/FinanceStickers";
import { PathSticker } from "@/components/art/PathStickers";
import { visibleUnits } from "@/lib/unitUnlock";
import { PathActivities } from "@/components/PathActivities";
const UNIT_ART = ["coin", "chain", "wallet", "talk", "pool", "frame", "chart", "vote", "flag", "pool", "book", "wallet"];
const FINANCE_CRITTERS = [1, 2, 5, 3, 4];
const UNIT_ACCENTS = ["gem", "gem", "heart", "chart", "coin", "gem", "coin", "chain", "trophy", "gem", "flag", "coin"];
export function PathView({ trackId, progress, onProgress }: { trackId: TrackId; progress: Progress; onProgress: (value: Progress) => void }) {
 const [path, setPath] = useState(() => getPath(trackId));
 const { units, nodes } = path;
 useEffect(() => { fetch(`/api/tracks/${trackId}/path`).then(r => r.ok ? r.json() : Promise.reject()).then(setPath).catch(() => {}); }, [trackId]);
 const [active, setActive] = useState<PathNode | null>(null);
 const unlocked = useMemo(() => visibleUnits(units, progress.completedNodeIds), [units, progress.completedNodeIds]);
 const firstOpen = nodes.find(node => !node.locked && !progress.completedNodeIds.includes(node.id) && unlocked.some(unit => unit.nodeIds.includes(node.id)));
 return <div className="app-shell path-page"><div className="course-overview">{getTrack(trackId)?.name} · {nodes.filter(node => node.lessonId && !node.locked).length} 节课程 · {getTerms(trackId).length} 个术语</div><PathActivities progress={progress} onProgress={onProgress}/>
 {unlocked.map((unit, unitIndex) => <section className="road-unit" key={unit.id} id={unit.id}><div className="unit-flag">Unit {unitIndex + 1} <small>{unit.title}</small></div><div className="road-list">{trackId === "crypto" && unitIndex >= 1 && unitIndex <= 4 ? <img src={`/collage/unit-${unitIndex + 1}.webp`} className="unit-sticker unit-sticker-top illustrated" alt="" /> : trackId === "finance" ? <FinanceSticker unitIndex={unitIndex} className="unit-sticker unit-sticker-top"/> : <PathSticker name={UNIT_ART[unitIndex % UNIT_ART.length]} className="unit-sticker unit-sticker-top"/>}{trackId === "finance" ? <FinanceSticker unitIndex={unitIndex} className="unit-sticker unit-sticker-accent" alternate/> : <PathSticker name={UNIT_ACCENTS[unitIndex % UNIT_ACCENTS.length]} className="unit-sticker unit-sticker-accent"/>}<svg className="road-drawing" viewBox={`0 0 300 ${unit.nodeIds.length*145}`} preserveAspectRatio="none" aria-hidden="true"><path d={unit.nodeIds.length === 1 ? 'M32 65 Q83 65 124 81' : unit.nodeIds.map((_,i) => `${i===0?'M':'C'} ${i===0?'55 65':`${i%2?290:10} ${i*145-80}, ${i%2?290:10} ${i*145+30}, ${i%2?195:75} ${i*145+65}`}`).join(' ')} fill="none" stroke="#00a34e" strokeWidth="48" strokeLinecap="round"/><path d={unit.nodeIds.length === 1 ? 'M32 65 Q83 65 124 81' : unit.nodeIds.map((_,i) => `${i===0?'M':'C'} ${i===0?'55 65':`${i%2?290:10} ${i*145-80}, ${i%2?290:10} ${i*145+30}, ${i%2?195:75} ${i*145+65}`}`).join(' ')} fill="none" stroke="#fff3bd" strokeWidth="4" strokeDasharray="14 17"/></svg>{unit.nodeIds.map((nid, i) => { const node = nodes.find(n => n.id === nid)!; const done = progress.completedNodeIds.includes(node.id); const title = (node.lessonId && getLesson(node.lessonId)?.title) || (node.type === 'practice' ? '练习' : node.type === 'chest' ? '宝箱' : node.type === 'unit_test' ? '单元测' : `课 ${node.index}`); return <div className={`road-stop stop-${i % 4}`} key={nid}><Critter variant={trackId === "finance" ? FINANCE_CRITTERS[(i + unitIndex) % FINANCE_CRITTERS.length] : i + unitIndex}/><NodeCircle node={node} done={done} stars={progress.nodeStars?.[node.id]} current={firstOpen?.id === node.id} locked={!!node.locked && !done} title={title} onClick={() => setActive(node)}/></div>; })}</div></section>)}
 <div className="unit-finish"><PathSticker name="flag"/><div><b>{unlocked.length < units.length ? "完成当前单元，解锁下一单元" : "继续闯关！"}</b><Link href={trackId === "crypto" ? "/map" : `/map/${trackId}`}>看完整地图 →</Link></div></div><BottomNav trackId={trackId}/>{active && <LessonPreviewModal trackId={trackId} node={active} lesson={active.lessonId ? getLesson(active.lessonId) ?? null : null} onClose={() => setActive(null)}/>}</div>;
}
