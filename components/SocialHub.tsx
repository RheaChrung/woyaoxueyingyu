"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BottomNav, CollageHero } from "@/components/Collage";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { PathSticker } from "@/components/art/PathStickers";
import { loadProgress } from "@/lib/progress";
import { syncLearnerXp, socialRequest, type FriendBoard, type Learner } from "@/lib/social";

type Action = "like" | "cheer" | "team";

export function SocialHub({ leaderboard = false }: { leaderboard?: boolean }) {
  const [board, setBoard] = useState<FriendBoard>();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" }).format(new Date());

  useEffect(() => {
    let active = true;
    socialRequest().then(async data => (await syncLearnerXp(loadProgress("crypto"), data)) ?? data)
      .then(data => { if (active) setBoard(data); })
      .catch(() => { if (active) setStatus("暂时连不上好友"); });
    return () => { active = false; };
  }, []);

  async function interact(friend: Learner, action: Action) {
    setBusy(true);
    setStatus("");
    try {
      const updated = await socialRequest("POST", { code: friend.code, action });
      setBoard(updated);
      const accepted = updated.interactions.some(event => event.day === day && event.from === friend.code && event.kind === "team");
      setStatus(action === "team" ? accepted ? "组队成功！" : "组队邀请已发出" : action === "like" ? "点赞已送达" : "加油已送达");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "互动失败，请重试");
    } finally {
      setBusy(false);
    }
  }

  const events = board?.interactions.filter(event => event.day === day) ?? [];
  const ranking = board?.me ? [board.me, ...board.friends].sort((a, b) => b.xp - a.xp || a.code.localeCompare(b.code)) : [];
  const learnedToday = (learner: Learner) => learner.activity?.date === day && learner.activity.lessons >= 1;

  return <main className="app-shell">
    <CollageHero />
    <div className="side-page">
      <h2 className="side-page-title">{leaderboard ? "好友排行榜" : "好友集合啦"}</h2>
      {!board && !status && <p>加载中…</p>}
      {board && !board.me && <div className="paper-panel"><p>选个头像、起个昵称，就能和好友一起学。</p><Link className="map-jump" href="/profile">创建档案 →</Link></div>}
      {leaderboard && board?.me && <section className="paper-panel hub-board">
        <h3><PathSticker name="trophy"/>各赛道 XP 余额合计</h3>
        <ol className="friend-ranking">{ranking.map((learner, index) => (
          <li key={learner.code}><b>{index + 1}</b><ProfileAvatar index={learner.avatar}/><span>{learner.name}{learner.code === board.me?.code && "（我）"}</span><strong>{learner.xp} XP</strong></li>
        ))}</ol>
        <Link className="map-jump" href="/friends">去好友列表 →</Link>
      </section>}
      {!leaderboard && <>
        <div className="profile-shortcuts"><Link href="/profile#find-friends">找好友</Link><Link href="/profile">编辑档案</Link><Link href="/leaderboard">排行榜</Link></div>
        {board?.me && board.friends.length === 0 && <p className="paper-panel">互相关注后，好友就会出现在这里。</p>}
        {board?.me && board.friends.map(friend => {
          const sent = (action: Action) => events.some(event => event.to === friend.code && event.kind === action);
          const received = (action: Action) => events.some(event => event.from === friend.code && event.kind === action);
          const team = sent("team") && received("team");
          const count = Number(learnedToday(board.me!)) + Number(learnedToday(friend));
          return <section key={friend.code} className="paper-panel social-friend">
            <div className="social-person"><ProfileAvatar index={friend.avatar}/><div><b>{friend.name}</b><p>{friend.xp} XP</p></div></div>
            {(received("like") || received("cheer")) && <p>{friend.name}{received("like") && " 给你点了赞"}{received("like") && received("cheer") && "，也"}{received("cheer") && " 给你加了油"}</p>}
            <div className="social-actions">
              <button className="ugly-button" disabled={busy || sent("like")} onClick={() => interact(friend, "like")}>{sent("like") ? "已点赞" : "点赞"}</button>
              <button className="ugly-button" disabled={busy || sent("cheer")} onClick={() => interact(friend, "cheer")}>{sent("cheer") ? "已加油" : "加油"}</button>
              <button className="ugly-button" disabled={busy || sent("team")} onClick={() => interact(friend, "team")}>{team ? "已组队" : sent("team") ? "等待回应" : received("team") ? "接受组队" : "邀组队"}</button>
            </div>
            {team && <div className="team-quest"><b>{count === 2 ? "双人任务完成！" : `今天两人各做 1 课 · ${count}/2`}</b>{count < 2 && <Link href="/learn/crypto">去做课 →</Link>}</div>}
            {!team && received("team") && <p>{friend.name} 邀你一起完成今天的课程。</p>}
          </section>;
        })}
      </>}
      <p role="status">{status}</p>
    </div>
    <BottomNav />
  </main>;
}
