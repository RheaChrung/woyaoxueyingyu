"use client";

import { Critter } from "@/components/Critter";
import type { DebtorStage, TrackId } from "@/lib/types";
import type { DebtorView } from "@/lib/debtor";

/** 讨债系统抬头：用户可读的中文阶段名（不暴露内部 stage id） */
const STAGE_LABEL: Record<DebtorStage, string> = {
  checked_in: "今日已打卡",
  day_nudge: "白天未学",
  night_debt: "夜间催债",
  miss_1: "断签 1 天",
  miss_2: "断签 2 天",
  miss_3: "断签 3 天",
  miss_5: "断签 5 天",
  miss_7: "断签 7 天",
  miss_long: "失联许久",
  returned: "回归补卡",
};

/** 越久没学，背景越沉、边框越狠 */
const STAGE_TONE: Record<DebtorStage, { bg: string; frame: string; tilt: string }> = {
  checked_in: { bg: "bg-[#0b1a0b]", frame: "border-brand-green", tilt: "" },
  day_nudge: { bg: "bg-[#0b1a0b]", frame: "border-brand-green", tilt: "-rotate-2" },
  night_debt: { bg: "bg-[#081208]", frame: "border-brand-green", tilt: "rotate-2" },
  miss_1: { bg: "bg-[#0a0f0a]", frame: "border-brand-green", tilt: "-rotate-3" },
  miss_2: { bg: "bg-[#0a0c0a]", frame: "border-brand-warn", tilt: "rotate-3" },
  miss_3: { bg: "bg-[#080a08]", frame: "border-brand-warn", tilt: "-rotate-1" },
  miss_5: { bg: "bg-[#060806]", frame: "border-brand-warn", tilt: "rotate-2" },
  miss_7: { bg: "bg-[#040504]", frame: "border-brand-warn", tilt: "-rotate-2" },
  miss_long: { bg: "bg-black", frame: "border-brand-warn", tilt: "rotate-1" },
  returned: { bg: "bg-[#0b1a0b]", frame: "border-brand-green", tilt: "" },
};

export function DebtorFullscreen({
  view,
  trackId,
  onContinue,
}: {
  view: DebtorView;
  trackId: TrackId;
  onContinue: () => void;
}) {
  const tone = STAGE_TONE[view.stage];
  const harsh =
    view.stage === "miss_2" ||
    view.stage === "miss_3" ||
    view.stage === "miss_5" ||
    view.stage === "miss_7" ||
    view.stage === "miss_long";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="debtor-headline"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between ${tone.bg} px-6 py-10 text-[#e8ffe8]`}
    >
      <p className="text-xs tracking-widest opacity-60">讨债系统 · {STAGE_LABEL[view.stage]}</p>

      <div className="flex flex-col items-center gap-5 text-center">
        <div className={`debtor-doodle ${tone.frame} ${tone.tilt}`}>
          {trackId === "finance"
            ? <img src="/collage/tracks/finance.webp" alt="" />
            : <Critter variant={view.stage === "returned" ? 5 : 0} />}
        </div>
        <h2
          id="debtor-headline"
          className={`text-3xl font-black ${harsh ? "text-brand-warn" : "text-brand-green"}`}
        >
          {view.headline}
        </h2>
        <p className="max-w-sm text-sm font-semibold leading-relaxed opacity-90">{view.body}</p>
      </div>

      <button
        type="button"
        onClick={onContinue}
        autoFocus
        className="ugly-button ugly-button-green w-full max-w-sm text-lg"
      >
        好，我学还不行吗
      </button>
    </div>
  );
}
