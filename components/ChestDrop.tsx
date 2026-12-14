"use client";

import Link from "next/link";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { PathSticker } from "@/components/art/PathStickers";
import { AVATARS } from "@/lib/avatarCatalog";
import { previewVoice } from "@/lib/pronunciation";
import type { ChestReward } from "@/lib/types";

export function ChestDrop({ reward, animate }: { reward: ChestReward; animate: boolean }) {
  return <div className={`chest-drop chest-drop-${reward.kind}${animate ? " chest-drop-reveal" : ""}`} role="status">
    {reward.kind === "avatar" ? <>
      <ProfileAvatar index={reward.amount} />
      <b>稀有掉落！{AVATARS[reward.amount]?.name}和专属嗓音</b>
      <div className="chest-drop-links">
        <button type="button" className="ugly-button" onClick={() => previewVoice("avatar", reward.amount)}>听它开口</button>
        <Link className="ugly-button chest-avatar-action" href={`/profile?avatar=${reward.amount}#avatar-${reward.amount}`}>去换头像 →</Link>
      </div>
    </> : <>
      <PathSticker name={reward.kind === "xp" ? "gem" : "heart"}/>
      <b>掉出来了！+{reward.amount} {reward.kind === "xp" ? "XP" : "颗心"}</b>
    </>}
  </div>;
}
