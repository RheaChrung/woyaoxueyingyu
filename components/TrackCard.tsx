"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { PathSticker } from "@/components/art/PathStickers";
import { playTrackEntrySound } from "@/lib/answerSound";
import { loadProgress } from "@/lib/progress";
import type { TrackMeta } from "@/lib/types";

const trackArt = {
  crypto: { background: "#f477b4", image: "/collage/tracks/crypto.webp" },
  finance: { background: "#ffdf1c", image: "/collage/tracks/finance.webp" },
  ai: { background: "#a8eb9a", image: "/collage/tracks/ai.webp" },
};

export function TrackCard({ track, total, termCount }: { track: TrackMeta; total: number; termCount: number }) {
  const [completed, setCompleted] = useState(0);

  const entering = useRef(false);

  function enterTrack(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (entering.current) {
      event.preventDefault();
      return;
    }
    if (!playTrackEntrySound()) return;
    event.preventDefault();
    entering.current = true;
    const href = event.currentTarget.href;
    window.setTimeout(() => {
      entering.current = false;
      window.location.assign(href);
    }, 255);
  }

  useEffect(() => {
    if (track.available) setCompleted(loadProgress(track.id).completedNodeIds.length);
  }, [track.available, track.id]);

  const { image, background } = trackArt[track.id];
  const content = <>
    <h2>{track.name}</h2>
    {track.available && <p className="track-term-count">{termCount} 个术语</p>}
    <div className="track-illustration"><img src={image} alt="" /></div>
    <div className="card-footer">
      <span>{track.available ? `进度 ${completed}/${total}` : track.blurb}</span>
      <span className="card-meter"><i style={{ width: total ? `${Math.min(100, completed / total * 100)}%` : "0%" }}/></span>
      <span className="play-stamp"><PathSticker name={track.available ? "play" : "lock"} /></span>
    </div>
  </>;
  const style = { background };

  return track.available
    ? <a href={`/learn/${track.id}`} className="track-card collage-track" style={style} onClick={enterTrack}>{content}</a>
    : <article className="track-card collage-track" style={style}>{content}</article>;
}
