import { dayPart, missDays, toDateString } from "@/lib/streak";
import type { DebtorStage, Progress } from "@/lib/types";

export interface DebtorView {
  stage: DebtorStage;
  headline: string;
  body: string;
  mascotSrc: string;
  showFullscreen: boolean;
}

export function selectDebtorStage(
  progress: Progress,
  now: Date,
  opts?: { justReturned?: boolean },
): DebtorStage {
  if (opts?.justReturned) return "returned";
  const today = toDateString(now);
  if (progress.lastActiveDate === today) return "checked_in";
  if (progress.lastActiveDate === null) {
    return dayPart(now) === "night" ? "night_debt" : "day_nudge";
  }
  const miss = missDays(progress.lastActiveDate, now);
  if (miss >= 30) return "miss_long";
  if (miss >= 7) return "miss_7";
  if (miss >= 5) return "miss_5";
  if (miss >= 3) return "miss_3";
  if (miss === 2) return "miss_2";
  if (miss === 1) return "miss_1";
  return dayPart(now) === "night" ? "night_debt" : "day_nudge";
}

const COPY: Record<DebtorStage, Omit<DebtorView, "stage" | "mascotSrc">> = {
  checked_in: {
    headline: "又让你装懂一天",
    body: "金链子已佩戴。连胜记在小本本上。",
    showFullscreen: false,
  },
  day_nudge: {
    headline: "你是不是以为我走了",
    body: "没有。我在你锁屏背面。今天的黑话还没刷。",
    showFullscreen: true,
  },
  night_debt: {
    headline: "今天的课算你赊账",
    body: "我站床尾，发票在手。睡前不学也行，利息照算。",
    showFullscreen: true,
  },
  miss_1: {
    headline: "寻人启事",
    body: "有同学昨晚走丢，疑似逃避 Crypto 黑话。见者请令其打开 App。",
    showFullscreen: true,
  },
  miss_2: {
    headline: "连胜低价甩了",
    body: "直播间已开：你的连胜火苗清仓中。不学就成交。",
    showFullscreen: true,
  },
  miss_3: {
    headline: "已置顶",
    body: "我变成你微信置顶好友。目前只回：.",
    showFullscreen: true,
  },
  miss_5: {
    headline: "网是我断的",
    body: "路由器旁多了一团绿影。想上网？先上一课。",
    showFullscreen: true,
  },
  miss_7: {
    headline: "已读不回判决书",
    body: "本院认为：宿主连续七天已读不学，特发此判决以示提醒。",
    showFullscreen: true,
  },
  miss_long: {
    headline: "检测到宿主已放弃治疗",
    body: "系统通知：学习进程休眠中。点一下复活，账本翻开即可。",
    showFullscreen: true,
  },
  returned: {
    headline: "我就知道你会回来",
    body: "捧花微笑中……记账本也翻开了。补一课消灾。",
    showFullscreen: true,
  },
};

export function getDebtorView(stage: DebtorStage): DebtorView {
  const c = COPY[stage];
  return {
    stage,
    headline: c.headline,
    body: c.body,
    showFullscreen: c.showFullscreen,
    mascotSrc: `/mascot/${stage}.svg`,
  };
}

export interface DebtorGateState {
  justReturned: boolean;
  dismissedDebt: boolean;
}

/**
 * What happens when the user taps the fullscreen CTA.
 * - Debt stage showing → switch to `returned` (捧花) and keep the fullscreen up,
 *   i.e. set justReturned WITHOUT dismissing.
 * - `returned` showing → close the gate (dismissedDebt).
 */
export function nextDebtorGate(
  shownStage: DebtorStage,
  state: DebtorGateState,
): DebtorGateState {
  if (shownStage === "returned" || shownStage === "checked_in") {
    return { ...state, dismissedDebt: true };
  }
  return { ...state, justReturned: true };
}

/**
 * Whether the debtor fullscreen should be shown on the learn page.
 * A pending corrupt-storage banner suppresses it so the user can see the banner;
 * dismissing/resetting the banner (corrupted=false) restores the normal gate.
 */
export function shouldShowDebtorGate(
  view: Pick<DebtorView, "showFullscreen">,
  state: { dismissedDebt: boolean; corrupted: boolean },
): boolean {
  return view.showFullscreen && !state.dismissedDebt && !state.corrupted;
}
