"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { combinedStreak } from "@/lib/streak";
import { studyProgress } from "@/lib/studyProgress";
import { StreakFlame } from "@/components/art/StreakFlame";
import type { Progress, TrackId } from "@/lib/types";
import { totalSpendableXp } from "@/lib/rewards";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { PathSticker } from "@/components/art/PathStickers";
import { PuddingGirl, YellowDog } from "@/components/art/Mascots";

export function CollageHero({ xp, hearts, progress, exitHref }: { xp?: number; hearts?: number; progress?: Progress; exitHref?: string }) {
  const [avatar, setAvatar] = useState<number | null>(null);
  useEffect(() => {
    const read = () => {
      const saved = localStorage.getItem("wyxyy.avatar");
      setAvatar(saved === null ? null : Number(saved));
    };
    read();
    window.addEventListener("learner-avatar", read);
    return () => window.removeEventListener("learner-avatar", read);
  }, []);
  const [saved, setSaved] = useState({ streakCount: 0, xp: 0, hearts: 5 });
  useEffect(() => {
    const tracks = studyProgress(progress);
    setSaved({ streakCount: combinedStreak(tracks, new Date()), xp: totalSpendableXp(tracks), hearts: tracks[0].hearts });
  }, [progress]);
  return <header className="collage-hero">
    {exitHref ? <Link href={exitHref} className="hero-avatar lesson-exit" aria-label="退出本课，回学习路径">‹ 退出</Link> : <Link href="/friends" className="hero-avatar" aria-label="好友和组队">{avatar === null ? <PathSticker name="person" /> : <ProfileAvatar index={avatar} />}</Link>}
    <span className="hero-wallet"><PathSticker name="gem"/> 术语学习中</span>
    <YellowDog className="hero-dog"/><PuddingGirl className="hero-person" />
    <div className="hero-title"><h1>我要学英语</h1><p>专业术语 · 行业黑话 · 边玩边学</p></div>
    <div className="hero-stats"><Link className="hero-streak" href={progress && progress.trackId !== "crypto" ? `/streak?track=${progress.trackId}` : "/streak"} aria-label={`连胜 ${saved.streakCount} 天，打开打卡日历`}><StreakFlame days={saved.streakCount}/> 连胜 <b>{saved.streakCount}</b> 天</Link><span><PathSticker name="gem"/> XP {xp ?? saved.xp}</span><span aria-label={`爱心 ${hearts ?? saved.hearts}`}><PathSticker name="heart"/> {hearts ?? saved.hearts}</span></div>
  </header>;
}

export { Critter } from "@/components/Critter";

const NAVIGATION = [
  { label: "首页", href: "/learn/crypto", icon: "home" },
  { label: "课程", href: "/tracks", icon: "book" },
  { label: "进度", href: "/map", icon: "map" },
  { label: "我的", href: "/profile", icon: "person" },
];

export function BottomNav({ trackId }: { trackId?: TrackId }) {
  const pathname = usePathname();
  const [recent, setRecent] = useState<TrackId>("crypto");
  useEffect(() => {
    try {
      if (trackId && pathname === `/learn/${trackId}`) localStorage.setItem("wyxyy.recent-track", trackId);
      const saved = localStorage.getItem("wyxyy.recent-track");
      if (saved === "ai" || saved === "finance" || saved === "crypto") setRecent(saved);
    } catch { /* default to Crypto when browser storage is unavailable */ }
  }, [pathname, trackId]);
  const currentTrack = trackId ?? recent;
  return <nav className="collage-nav" aria-label="主要导航">
    {NAVIGATION.map(item => {
      const href = item.href === "/learn/crypto" ? `/learn/${currentTrack}` : item.href === "/map" && currentTrack !== "crypto" ? `/map/${currentTrack}` : item.href;
      return (
      <Link key={item.href} href={href} aria-current={pathname === href ? "page" : undefined}>
        <PathSticker name={item.icon} /><small>{item.label}</small>
      </Link>
    ); })}
  </nav>;
}
