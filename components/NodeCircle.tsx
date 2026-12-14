"use client";

import type { PathNode } from "@/lib/types";

export function NodeCircle({
  node,
  done,
  stars,
  current,
  locked,
  title,
  onClick,
}: {
  node: PathNode;
  done: boolean;
  stars?: number;
  current: boolean;
  locked: boolean;
  title?: string;
  onClick: () => void;
}) {
  const state = locked ? "locked" : done ? "done" : current ? "active" : "available";
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        disabled={locked}
        onClick={onClick}
        className={`lesson-node ${state}`}
        aria-label={title ? `关卡 ${node.index}: ${title}` : `关卡 ${node.index}`}
      >
        {node.index}
      </button>
      {done && stars && <span className="node-stars" aria-label={`${stars} 星`}>{Array.from({length: 3}, (_, i) => <span key={i} className={i < stars ? "earned" : ""}>★</span>)}</span>}
      {title ? <span className="lesson-label">{title}</span> : null}
    </div>
  );
}
