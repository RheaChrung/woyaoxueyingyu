"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChestDrop } from "@/components/ChestDrop";
import { playChestSound } from "@/lib/answerSound";
import { CHEST_ODDS, legacyAvatar, openDailyChest, unlockedAvatars } from "@/lib/chest";
import { selectedAvatar } from "@/lib/pronunciation";
import { sharedDailyProgress, studyProgress } from "@/lib/studyProgress";
import { PathSticker } from "@/components/art/PathStickers";
import { loadProgress, saveHeartProgress, saveProgress } from "@/lib/progress";
import { HEART_PRICE, redeemSharedHeart, totalSpendableXp } from "@/lib/rewards";
import { toDateString } from "@/lib/streak";
import { syncLearnerXp } from "@/lib/social";
import { MAX_HEARTS, type Progress } from "@/lib/types";

export function PathActivities({ progress, onProgress }: { progress: Progress; onProgress: (value: Progress) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<"quest" | "chest">("quest");
  const [opened, setOpened] = useState(false);
  const [status, setStatus] = useState("");
  const today = sharedDailyProgress(studyProgress(progress), new Date());
  const tasks = [
    { text: "热启动", detail: "完成第 1 课", done: today.lessons >= 1 },
    { text: "再塞一块砖", detail: "今天累计完成 2 课", done: today.lessons >= 2 },
    { text: "鳄鱼也会鼓掌", detail: "今天有 1 课拿三星", done: today.perfect > 0 },
  ];
  const count = tasks.filter(task => task.done).length;
  const remaining = today.lessons < 2 ? `再完成 ${2 - today.lessons} 课` : "再拿一次三星";
  const balance = totalSpendableXp(studyProgress(progress));

  function open(panel: "quest" | "chest") {
    setActive(panel);
    setOpened(false);
    setStatus("");
    dialog.current?.showModal();
  }

  function claim() {
    const latest = loadProgress(progress.trackId);
    const now = new Date();
    const tracks = studyProgress(latest);
    const updated = openDailyChest(latest, now, unlockedAvatars(tracks, selectedAvatar(), legacyAvatar()), Math.random, sharedDailyProgress(tracks, now));
    if (!updated) return;
    if (updated.hearts !== latest.hearts) saveHeartProgress(updated);
    else saveProgress(updated);
    onProgress(updated);
    void syncLearnerXp(updated);
    playChestSound();
    setOpened(true);
  }

  function exchange() {
    const latest = loadProgress(progress.trackId);
    const result = redeemSharedHeart(latest, studyProgress(latest), toDateString(new Date()));
    if (!result) return;
    result.debited.forEach(track => saveProgress(track));
    saveHeartProgress(result.current);
    onProgress(result.current);
    void syncLearnerXp(result.current);
    setStatus("换到 1 颗心，扣除 30 XP");
  }

  return <>
    <aside className="path-side" aria-label="学习活动">
      <button type="button" onClick={() => open("quest")}><PathSticker name="quest"/><b>每日任务</b><small>{count}/3</small></button>
      <Link href="/leaderboard"><PathSticker name="trophy"/><b>排行榜</b></Link>
      <button type="button" onClick={() => open("chest")}><PathSticker name="chest"/><b>宝箱</b></button>
    </aside>
    <dialog ref={dialog} className="activity-dialog ugly-card" aria-labelledby="activity-title">
      <div className={active === "chest" && opened ? "chest-pop" : undefined}><PathSticker name={active === "chest" && today.chestReward ? "chestOpen" : active}/></div>
      <h2 id="activity-title">{active === "quest" ? "今日整活清单" : "宝箱和补心铺"}</h2>
      {active === "quest" && <p>三个课程都计入今天的任务。</p>}
      {active === "quest" ? <>
        <ul className="quest-list">{tasks.map(task => <li key={task.text}><b>{task.done ? "✓" : "○"} {task.text}</b><small>{task.detail}</small></li>)}</ul>
        <button className="ugly-button" type="button" onClick={() => setActive("chest")}>去开宝箱</button>
      </> : <>
        <p>{today.chestClaimed ? "今天的宝箱已经开过啦" : "做完 3 项每日任务，开一次宝箱"}</p>
        {today.chestReward && <ChestDrop reward={today.chestReward} animate={opened} />}
        {!today.chestClaimed && <>
          {count < 3 && <p>已完成 {count}/3 · {remaining}</p>}
          {count < 3 && <button className="ugly-button" type="button" onClick={() => setActive("quest")}>去看任务</button>}
          <button className="ugly-button" type="button" onClick={claim} disabled={count < 3}>啪！开宝箱</button>
          <small className="reward-note">XP {CHEST_ODDS.xp}% · 爱心 {CHEST_ODDS.heart}% · 头像＋嗓音 {CHEST_ODDS.avatar}%</small>
          <small className="reward-note">心满了，或头像已集齐，对应掉落换成 XP。</small>
        </>}
        <hr />
        <p>可兑换 {balance} XP · {progress.hearts}/{MAX_HEARTS} 颗心</p>
        <button className="ugly-button" type="button" onClick={exchange} disabled={balance < HEART_PRICE || progress.hearts >= MAX_HEARTS}>{HEART_PRICE} XP 换 1 颗心</button>
        {balance < HEART_PRICE && progress.hearts < MAX_HEARTS && <p>还差 {HEART_PRICE - balance} XP。没心时也可以做复习，完成就补 1 颗心。</p>}
        <small className="reward-note">补心铺和排行榜使用同一个 XP 余额。</small>
      </>}
      <p role="status">{status}</p>
      <form method="dialog"><button className="ugly-button" type="submit">关闭</button></form>
    </dialog>
  </>;
}
