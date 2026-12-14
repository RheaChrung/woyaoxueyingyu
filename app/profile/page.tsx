"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { legacyAvatar, rememberOriginalAvatar, STARTER_AVATARS, unlockedAvatars } from "@/lib/chest";
import { studyProgress } from "@/lib/studyProgress";
import { previewVoice, selectedAvatar } from "@/lib/pronunciation";
import { BottomNav, CollageHero } from "@/components/Collage";
import { FindFriends } from "@/components/FindFriends";
import { PathSticker } from "@/components/art/PathStickers";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { AVATARS } from "@/lib/avatarCatalog";
import { learnerProgress, socialRequest, type FriendBoard } from "@/lib/social";

export default function ProfilePage() {
  const [board, setBoard] = useState<FriendBoard>({ me: null, friends: [], following: [], followers: [], results: [], interactions: [] });
  const [name, setName] = useState("");
  const [unlocked, setUnlocked] = useState(() => unlockedAvatars([]));
  const [avatar, setAvatar] = useState(0);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    setUnlocked(unlockedAvatars(studyProgress(), selectedAvatar(), legacyAvatar()));
    const { xp, activity } = learnerProgress();
    socialRequest().then(async result => {
      if (result.me && (result.me.xp !== xp || !result.me.activity)) return socialRequest("PUT", { ...result.me, xp, activity });
      return result;
    }).then(result => {
      if (!active) return;
      setBoard(result);
      if (result.me) rememberOriginalAvatar(result.me.avatar);
      const collection = unlockedAvatars(studyProgress(), result.me?.avatar ?? selectedAvatar(), legacyAvatar());
      setUnlocked(collection);
      const requested = new URLSearchParams(location.search).get("avatar");
      const target = requested === null ? undefined : Number(requested);
      setAvatar(target !== undefined && collection.has(target) ? target : result.me?.avatar ?? 0);
      setName(result.me?.name ?? "");

    }).catch(() => { if (active) setMessage("暂时连不上好友榜"); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!unlocked.has(avatar)) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await socialRequest("PUT", { name, avatar, ...learnerProgress() });
      setBoard(result);
      if (result.me) {
        localStorage.setItem("wyxyy.avatar", String(result.me.avatar));
        window.dispatchEvent(new Event("learner-avatar"));
      }
      setMessage("✓ 档案已保存");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "暂时连不上好友榜");
    } finally {
      setBusy(false);
    }
  }

  return <main className="app-shell">
    <CollageHero />
    <div className="side-page">
      <h2 className="side-page-title">我的</h2>
      <div className="profile-shortcuts"><a href="#find-friends">找好友 ↓</a><a href="/leaderboard">好友榜 ↓</a><Link href="/settings">声音设置</Link></div>
      <form className="paper-panel" onSubmit={submit}>
        {board.me && <>          <div className="friend-code">
            <span>我的 ID <strong>{board.me.code}</strong></span>
            <button className="ugly-button" type="button" onClick={async () => {
              try {
                await navigator.clipboard.writeText(board.me!.code);
                setMessage("ID 已复制");
              } catch {
                setMessage("可以选中ID 手动复制");
              }
            }}>复制 ID</button>
          </div>
</>}
        <label className="input-label" htmlFor="learner-name">昵称</label>
        <input id="learner-name" value={name} required maxLength={20} onChange={event => setName(event.target.value)} />
        <fieldset><legend className="input-label">选个陪你学的小搭子</legend>
          <p className="avatar-voice-note">前 {STARTER_AVATARS} 位先报到 · 已收集 {unlocked.size}/{AVATARS.length}。剩下的会从宝箱里稀有掉落，头像和嗓音一起解锁。</p>
          <p className="avatar-voice-note">点头像听它说「I want to study English!」。保存后，选「跟着头像变」时，小搭子会用自己的声音陪你读每个英文词。</p>
          <div className="avatar-options">
            {AVATARS.map(({ name: label }, index) => (
              <button key={index} id={`avatar-${index}`} type="button" aria-label={label} aria-pressed={avatar === index} className={unlocked.has(index) ? undefined : "avatar-locked"}
                aria-disabled={!unlocked.has(index)}
                onClick={() => {
                  if (!unlocked.has(index)) { setMessage("这位小搭子藏在宝箱里，掉落时会一起带上它的声音。"); return; }
                  setAvatar(index); previewVoice("avatar", index);
                }}>
                <ProfileAvatar index={index} />
                {!unlocked.has(index) && <span className="avatar-lock-stamp" aria-hidden="true"><PathSticker name="lock" /></span>}
              </button>
            ))}
          </div>
        </fieldset>
        <button className="ugly-button" type="submit" disabled={busy}>保存档案</button>
        <span role="status" className="profile-save-status">{message}</span>
      </form>
      <FindFriends board={board} onBoard={setBoard} />
    </div>
    <BottomNav />
  </main>;
}
