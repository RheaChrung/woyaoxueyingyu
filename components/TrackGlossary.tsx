"use client";

import { PronounceButton } from "@/components/PronounceButton";
import { pronounce } from "@/lib/pronunciation";

import { useMemo, useState } from "react";
import { getLesson, getPath, getTerms } from "@/lib/curriculum";

import type { TrackId } from "@/lib/types";

export function TrackGlossary({ trackId }: { trackId: TrackId }) {
  const vocabulary = useMemo(() => getTerms(trackId), [trackId]);
  const lessonByTerm = useMemo(() => new Map(getPath(trackId).nodes.flatMap(node => {
    const lesson = node.lessonId && getLesson(node.lessonId);
    return lesson ? lesson.termIds.map(id => [id, lesson.title] as const) : [];
  })), [trackId]);
  const [query, setQuery] = useState("");
  const needle = query.trim().normalize("NFKC").toLowerCase();
  const results = needle ? vocabulary.filter(term =>
    [term.en, term.zh].some(value => value.normalize("NFKC").toLowerCase().includes(needle)),
  ) : [];

  return <details className="paper-panel glossary-panel">
    <summary>查术语</summary>
    <label className="input-label" htmlFor="track-term-search">英文、缩写或中文</label>
    <input type="search" id="track-term-search" placeholder={trackId === "ai" ? "例如 Transformer、模型幻觉、召回率" : trackId === "finance" ? "例如 ETF、毛利率、尽调" : "例如 LP、托管、尽调"} value={query}
      onChange={event => setQuery(event.target.value)} />
    {needle && <p role="status">{results.length ? `找到 ${results.length} 个词条${results.length > 24 ? "，显示前 24 个" : ""}` : "词库暂未收录这个词"}</p>}
    <dl className="glossary-results">{results.slice(0, 24).map(term => <div key={term.id}>
      <dt className="vocab-pronounce">{term.en}<PronounceButton word={term.en} onPlay={pronounce} /></dt>
      <dd>{term.zh}</dd>
      {term.tip && <dd>{term.tip}</dd>}
      {lessonByTerm.has(term.id) && <dd className="glossary-lesson">{lessonByTerm.get(term.id)}</dd>}
    </div>)}</dl>
  </details>;
}
