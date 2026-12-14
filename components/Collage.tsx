"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { combinedStreak } from "@/lib/streak";
import { studyProgress } from "@/lib/studyProgress";
import { StreakFlame } from "@/components/art/StreakFlame";
import type { Progress, TrackId } from "@/lib/types";
import { spendableXp } from "@/lib/rewards";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { PathSticker } from "@/components/art/PathStickers";
import { PuddingGirl, YellowDog } from "@/components/art/Mascots";

export function CollageHero({ xp, hearts, progress }: { xp?: number; hearts?: number; progress?: Progress }) {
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
  const [saved, setSaved] = useState({ streakCount: 0, xp: 0 });
  useEffect(() => {
    const tracks = studyProgress(progress);
    setSaved({ streakCount: combinedStreak(tracks, new Date()), xp: spendableXp(tracks[0]) });
  }, [progress]);
  return <header className="collage-hero">
    <Link href="/friends" className="hero-avatar" aria-label="好友和组队">{avatar === null ? <PathSticker name="person" /> : <ProfileAvatar index={avatar} />}</Link><span className="hero-wallet"><PathSticker name="gem"/> 术语学习中</span>
    <YellowDog className="hero-dog"/><PuddingGirl className="hero-person" />
    <div className="hero-title"><h1>我要学英语</h1><p>专业术语 · 行业黑话 · 边玩边学</p></div>
    <div className="hero-stats"><Link className="hero-streak" href={progress && progress.trackId !== "crypto" ? `/streak?track=${progress.trackId}` : "/streak"} aria-label={`连胜 ${saved.streakCount} 天，打开打卡日历`}><StreakFlame days={saved.streakCount}/> 连胜 <b>{saved.streakCount}</b> 天</Link><span><PathSticker name="gem"/> XP {xp ?? saved.xp}</span>{hearts !== undefined && <span aria-label={`爱心 ${hearts}`}><PathSticker name="heart"/> {hearts}</span>}</div>
  </header>;
}

export { Critter } from "@/components/Critter";

const NAVIGATION = [
  { label: "首页", href: "/tracks", icon: "home" },
  { label: "课程", href: "/learn/crypto", icon: "book" },
  { label: "进度", href: "/map", icon: "map" },
  { label: "我的", href: "/profile", icon: "person" },
];

export function BottomNav({ trackId = "crypto" }: { trackId?: TrackId }) {
  const pathname = usePathname();
  return <nav className="collage-nav" aria-label="主要导航">
    {NAVIGATION.map(item => {
      const href = item.href === "/learn/crypto" ? `/learn/${trackId}` : item.href === "/map" && trackId !== "crypto" ? `/map/${trackId}` : item.href;
      return (
      <Link key={item.href} href={href} aria-current={pathname === href ? "page" : undefined}>
        <PathSticker name={item.icon} /><small>{item.label}</small>
      </Link>
    ); })}
  </nav>;
}
