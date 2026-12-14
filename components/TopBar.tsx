"use client";
import { spendableXp } from "@/lib/rewards";

import type { Progress } from "@/lib/types";
import { CollageHero } from "@/components/Collage";
export function TopBar({ progress }: { progress: Progress }) {
  return <div className="hero-shell"><CollageHero progress={progress} xp={spendableXp(progress)} hearts={progress.hearts}/></div>;
}
