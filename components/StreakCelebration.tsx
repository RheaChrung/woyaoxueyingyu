"use client";

import { useEffect, useRef } from "react";
import { StreakShare } from "@/components/StreakShare";
import { StreakMascot } from "@/components/art/Mascots";
import { StreakFlame } from "@/components/art/StreakFlame";
import { streakMilestone } from "@/lib/streakMilestones";

export function StreakCelebration({ days, onClose }: { days: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return <dialog ref={dialog} className="streak-party ugly-card" aria-labelledby="streak-party-title" onClose={onClose}>
    <div className="streak-confetti" aria-hidden="true">
      {Array.from({ length: 12 }, (_, index) => <span key={index} style={{
        left: (9 + index * 7.5) + "%", animationDelay: (index % 4) * 0.04 + "s",
      }} />)}
    </div>
    <div className="streak-party-avatar"><div className="profile-avatar-art streak-mascot-art"><StreakMascot days={days}/></div><StreakFlame days={days}/></div>
    <h2 id="streak-party-title">哇！连胜 {days} 天！</h2>
    <p>解锁「{streakMilestone(days)?.name}」</p>
    {days >= 5 && <StreakShare days={days} />}
    <form method="dialog"><button type="submit" className="ugly-button">好耶！</button></form>
  </dialog>;
}
