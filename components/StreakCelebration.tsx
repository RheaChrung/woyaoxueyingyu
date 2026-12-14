"use client";

import { useEffect, useId, useRef, useState } from "react";
import { StreakShare } from "@/components/StreakShare";
import { StreakMascot } from "@/components/art/Mascots";
import { StreakFlame } from "@/components/art/StreakFlame";
import { streakMilestone } from "@/lib/streakMilestones";

export function StreakCelebration({ days, onClose }: { days: number; onClose: () => void }) {
  const shareId = useId();
  const [sharing, setSharing] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return <dialog ref={dialog} className="streak-party ugly-card" aria-labelledby="streak-party-title" onClose={onClose}>
    <div className="streak-party-cheers" aria-hidden="true"><span>✦</span><span>👏</span><span>🎉</span><span>✧</span></div>
    <div className="streak-confetti" aria-hidden="true">
      {Array.from({ length: 12 }, (_, index) => <span key={index} style={{
        left: (9 + index * 7.5) + "%", animationDelay: (index % 4) * 0.04 + "s",
      }} />)}
    </div>
    <div className="streak-party-avatar"><div className="profile-avatar-art streak-mascot-art"><StreakMascot days={days}/></div><StreakFlame days={days}/></div>
    <h2 id="streak-party-title">哇！连胜 {days} 天！</h2>
    <p>解锁「{streakMilestone(days)?.name}」</p>
    <form method="dialog" className="streak-party-actions">
      <button type="submit" className="ugly-button">好耶！</button>
      <button type="button" className="ugly-button" aria-expanded={sharing} aria-controls={shareId}
        onClick={() => setSharing(value => !value)}>分享一下</button>
    </form>
    <div id={shareId} className="streak-party-share" hidden={!sharing}>
      {sharing && <StreakShare days={days} />}
    </div>
  </dialog>;
}
