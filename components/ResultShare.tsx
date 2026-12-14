"use client";

import { useState } from "react";
import { streakShareData } from "@/lib/streakShare";

export function ResultShare({ days }: { days: number }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const data = streakShareData(days);
  const shareText = `${data.text}\n${data.url}`;

  async function share() {
    setStatus("idle");
    if (typeof navigator.share === "function" && navigator.canShare?.(data) !== false) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return <div className="result-share">
    <button type="button" className="ugly-button" onClick={share}>分享连胜</button>
    <div role="status">{status === "copied" && "已复制连胜文案和链接"}</div>
    {status === "manual" && <label>
      长按或选中文案复制
      <textarea readOnly rows={3} value={shareText} onFocus={event => event.currentTarget.select()} />
    </label>}
  </div>;
}
