"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BottomNav, CollageHero } from "@/components/Collage";
import { StreakShare } from "@/components/StreakShare";
import { StreakCelebration } from "@/components/StreakCelebration";
import { StreakFlame } from "@/components/art/StreakFlame";
import { saveProgress } from "@/lib/progress";
import { spendableXp } from "@/lib/rewards";
import { syncLearnerXp } from "@/lib/social";
import { combinedCheckInDates, combinedStreak, longestStreak, streakAt, streakDayStatus, toDateString } from "@/lib/streak";
import { celebrationMilestone, STREAK_MILESTONES } from "@/lib/streakMilestones";
import { repairStreakDay, STREAK_REPAIR_PRICE } from "@/lib/streakRepair";
import { studyProgress } from "@/lib/studyProgress";
import type { Progress, TrackId } from "@/lib/types";

const dayLabels = ["一", "二", "三", "四", "五", "六", "日"];
const labels = { empty: "无记录", pending: "今天还没打卡", checked: "已打卡", resumed: "重新打卡", missed: "断签", repaired: "已补卡" };

export function StreakCalendar({ trackId }: { trackId: TrackId }) {
  const [now, setNow] = useState<Date>();
  const [progress, setProgress] = useState<Progress[]>([]);
  const [month, setMonth] = useState<Date>();
  const [selected, setSelected] = useState<string>();
  const [sharing, setSharing] = useState<number>();
  const [status, setStatus] = useState("");
  const [celebration, setCelebration] = useState<number>();

  useEffect(() => {
    const today = new Date();
    setNow(today);
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    const read = () => setProgress(studyProgress());
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);

  if (!now || !month) return <main className="app-shell p-5">加载打卡日历…</main>;
  const dates = combinedCheckInDates(progress);
  const repaired = new Set(progress.flatMap(track => track.repairedDates ?? []));
  const today = toDateString(now);
  const first = [...dates].sort()[0];
  const current = combinedStreak(progress, now);
  const longest = longestStreak(dates);
  const nextMilestone = STREAK_MILESTONES.find(item => item.days > longest);
  const balance = progress.reduce((sum, track) => sum + spendableXp(track), 0);
  const currentTrack = progress.find(track => track.trackId === trackId);
  const year = month.getFullYear();
  const index = month.getMonth();
  const leading = (month.getDay() + 6) % 7;
  const days = Array.from({ length: new Date(year, index + 1, 0).getDate() }, (_, offset) => {
    const day = offset + 1;
    const date = toDateString(new Date(year, index, day));
    const status: keyof typeof labels = repaired.has(date) ? "repaired" : streakDayStatus(date, today, dates, first);
    return { day, date, status };
  });
  const selectedDay = days.find(day => day.date === selected);
  const checked = days.filter(day => dates.has(day.date)).length;
  const journal = days.filter(day => day.status !== "empty").reverse();
  const isCurrentMonth = index === now.getMonth() && year === now.getFullYear();

  function changeMonth(step: number) {
    setMonth(new Date(year, index + step, 1));
    setSelected(undefined);
  }

  function repair() {
    if (!selected) return;
    const at = new Date();
    const latest = studyProgress().sort((a, b) => Number(b.trackId === trackId) - Number(a.trackId === trackId));
    const updated = repairStreakDay(latest, selected, toDateString(at));
    if (!updated) {
      setProgress(latest);
      setStatus("这一天暂时补不了，看看日期和 XP 余额。");
      return;
    }
    updated.forEach((track, index) => { if (track !== latest[index]) saveProgress(track); });
    setProgress(updated);
    setSelected(undefined);
    setStatus("补卡成功，漏掉的小火苗回来啦！");
    const run = combinedStreak(updated, at);
    if (celebrationMilestone(combinedStreak(latest, at), run)) setCelebration(run);
    if (updated[0]) void syncLearnerXp(updated[0]);
  }

  return <main className="app-shell">
    <CollageHero progress={currentTrack} xp={currentTrack && spendableXp(currentTrack)} />
    {celebration && <StreakCelebration days={celebration} onClose={() => setCelebration(undefined)} />}
    <div className="side-page">
      <h2 className="side-page-title">火苗打卡簿</h2>
      <section className="paper-panel streak-score">
        <StreakFlame days={current}/>
        <div><b>连胜 {current} 天</b><p>最长 {longest} 天 · 共打卡 {dates.size} 天</p>{nextMilestone && <p className="streak-next-label">再连胜 {nextMilestone.days - current} 天 · {nextMilestone.name}</p>}</div>
        {current > 0 && <button className="streak-share-hero" type="button" aria-expanded={sharing === current}
          onClick={() => setSharing(sharing === current ? undefined : current)}>
          <svg viewBox="0 0 40 40" fill="none" stroke="#171612" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path fill="#fff5cd" d="m7 19 16-10 6 14-18 4-4 1Z"/>
            <path fill="#fc85bc" d="m12 27 3 8 5-2-3-7m7-17 3-2 8 15-6 1Z"/>
            <path d="m31 6 3-3m1 9 4-1"/>
          </svg>
          <span>晒一晒</span>
        </button>}
      </section>
      {sharing !== undefined && <div className="paper-panel streak-share-panel">
        <div><h3>{sharing} 天炫耀卡</h3><button type="button" className="streak-share-trigger" onClick={() => setSharing(undefined)}>收起来</button></div>
        <StreakShare days={sharing} />
      </div>}
      <section className="paper-panel streak-calendar" aria-label="打卡日历">
        <div className="streak-month">
          <button className="ugly-button" aria-label="上个月" type="button" onClick={() => changeMonth(-1)}>‹</button>
          <h3>{year} 年 {index + 1} 月 · {checked} 天打卡</h3>
          <button className="ugly-button" aria-label="下个月" disabled={isCurrentMonth} type="button" onClick={() => changeMonth(1)}>›</button>
        </div>
        <div className="streak-grid">
          {dayLabels.map(day => <b className="streak-weekday" key={day}>{day}</b>)}
          {Array.from({ length: leading }, (_, index) => <span aria-hidden="true" key={"empty-" + index}/>)}
          {days.map(({ day, date, status }) => {
            const className = `streak-day streak-day-${status}`;
            return <button key={date} className={className} type="button"
              aria-label={date + " " + labels[status]} aria-current={date === today ? "date" : undefined}
              aria-pressed={date === selected} onClick={() => { setSelected(date); setStatus(""); }}>
              {day}{status === "missed" && <span className="streak-missed-mark" aria-hidden="true">✦</span>}{dates.has(date) && <StreakFlame days={streakAt(date, dates)} />}
            </button>;
          })}
        </div>
        <p className="streak-legend"><span>火苗 · 已打卡</span><span>✦ · 点一下补卡</span><span>绿色 · 已补卡</span></p>
        {selectedDay && <div className="streak-repair">
          <p><strong>{selectedDay.date}</strong> · {labels[selectedDay.status]}</p>
          {selectedDay.status === "missed" ? <><p>这天的火苗掉了 · 可用 {balance} XP</p>
          <button className="ugly-button" type="button" onClick={repair} disabled={balance < STREAK_REPAIR_PRICE}>
            {balance < STREAK_REPAIR_PRICE ? `还差 ${STREAK_REPAIR_PRICE - balance} XP` : `用 ${STREAK_REPAIR_PRICE} XP 补这天`}
          </button></> : <p>{selectedDay.date > today ? "这天还没到，先不用补。" : selectedDay.date === today && !dates.has(today) ? "做一课就能点亮今天的小火苗。" : selectedDay.status === "empty" ? "这天在第一次打卡之前，补卡从第一次打卡之后算。" : "这天的小火苗已经点亮啦。"}</p>}
        </div>}
        <p className="streak-feedback" role="status">{status}</p>
      </section>
      <section className="paper-panel streak-badges">
        <h3>火苗进化史</h3>
        <ul>{STREAK_MILESTONES.map(item => <li key={item.days} className={longest >= item.days ? "streak-earned" : nextMilestone?.days === item.days ? "streak-next" : ""}>
          <StreakFlame days={item.days} /><b>{item.days} 天</b><small>{item.name}</small>
          {item.days >= 5 && longest >= item.days && <button type="button" className="streak-share-trigger" onClick={() => setSharing(sharing === item.days ? undefined : item.days)}>炫耀 ↗</button>}
          <span className="sr-only">{longest >= item.days ? "已解锁" : "待解锁"}</span>
        </li>)}</ul>
      </section>
      <section className="paper-panel streak-journal">
        <h3>打卡日记</h3>
        {journal.length ? <ul>{journal.map(day => <li key={day.date}><time dateTime={day.date}>{index + 1} 月 {day.day} 日</time><b>{labels[day.status]}</b></li>)}</ul>
          : <p>这个月还没有打卡记录。</p>}
        <Link className="map-jump" href={`/learn/${trackId}`}>回课程 →</Link>
      </section>
    </div>
    <BottomNav trackId={trackId} />
  </main>;
}
