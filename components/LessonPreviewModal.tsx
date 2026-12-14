"use client";

import { PronounceButton } from "@/components/PronounceButton";
import { pronounce, stopPronunciation } from "@/lib/pronunciation";

import { getTermById } from "@/lib/curriculum";
import type { Lesson, PathNode } from "@/lib/types";
import Link from "next/link";
import { markLessonEntry } from "@/lib/lessonEntry";

export function LessonPreviewModal({
  trackId,
  node,
  lesson,
  onClose,
}: {
  trackId: string;
  node: PathNode;
  lesson: Lesson | null;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/40 p-4 sm:items-center">
      <div className="ugly-card max-h-[90dvh] w-full max-w-md overflow-y-auto bg-brand-card p-5">
        <p className="text-xs font-bold opacity-60">第 {node.index} 关</p>
        <h3 className="mt-1 text-xl font-black">{lesson?.title ?? "本关内容准备中"}</h3>
        <p className="mt-2 text-sm font-semibold opacity-80">
          {lesson
            ? `本关约 ${lesson.exercisePlan.length} 题 · 新词 ${lesson.termIds.length} 个`
            : "占位关卡，先去前面可玩的课。"}
        </p>
        {lesson && (
          <ul className="mt-3 grid gap-1">
            {lesson.termIds.map(id => {
              const term = getTermById(id);
              return term && (
                <li key={id} className="rounded-lg bg-yellow-100 px-3 py-1 text-sm vocab-pronounce">
                  <span><strong>{term.en}</strong> · {term.zh}</span><PronounceButton word={term.en} onPlay={pronounce} />
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={() => { stopPronunciation(); onClose(); }} className="ugly-button flex-1 bg-brand-card">
            关闭
          </button>
          {lesson && !node.locked ? (
            <Link
              href={`/lesson/${trackId}/${node.id}`}
              className="ugly-button ugly-button-green flex-1 text-center"
              onClick={() => { stopPronunciation(); markLessonEntry(node.id, "chime"); }}
            >
              开始
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
