"use client";

import { useState, type FormEvent } from "react";
import { ProfileAvatar } from "@/components/ProfileAvatar";
import { PathSticker } from "@/components/art/PathStickers";
import { socialRequest, type FriendBoard, type Learner } from "@/lib/social";

export function FindFriends({ board, onBoard }: { board: FriendBoard; onBoard: (value: FriendBoard) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Learner[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  async function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.trim()) return;
    setBusy(true);
    setStatus("");
    setResults(null);
    try {
      const updated = await socialRequest("GET", undefined, query.trim());
      onBoard(updated);
      setResults(updated.results);
    } catch {
      setStatus("刚刚没搜到，咱再试一次");
    } finally {
      setBusy(false);
    }
  }

  async function follow(learner: Learner) {
    setBusy(true);
    setStatus("");
    try {
      const updated = await socialRequest("POST", { code: learner.code });
      onBoard(updated);
      setStatus(updated.friends.some(friend => friend.code === learner.code) ? "你们已成为好友" : "已关注");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "关注失败，请重试");
    } finally {
      setBusy(false);
    }
  }

  function rows(learners: Learner[]) {
    return <ul className="friend-results">{learners.map(learner => {
      const followed = board.following.includes(learner.code);
      const followsYou = board.followers.some(follower => follower.code === learner.code);
      return <li key={learner.code}>
        <ProfileAvatar index={learner.avatar} />
        <span><b>{learner.name}</b><small>ID {learner.code}</small></span>
        <button type="button" className="ugly-button" disabled={busy || followed} onClick={() => follow(learner)}>
          {followed ? followsYou ? "已是好友" : "已关注" : followsYou ? "回关" : "关注"}
        </button>
      </li>;
    })}</ul>;
  }

  const incoming = board.followers.filter(learner => !board.following.includes(learner.code));

  return <section className="paper-panel" id="find-friends">
    <h3><PathSticker name="person" />谁是我的 BFF？</h3>
    {board.me ? <>
      <form className="friend-form" onSubmit={search}>
        <input aria-label="搜好友昵称" placeholder="搜昵称，找好朋友" value={query} maxLength={40} required
          onChange={event => { setQuery(event.target.value); setResults(null); }} />
        <button className="ugly-button" type="submit" disabled={busy}>找找看</button>
      </form>
      {results && (results.length ? rows(results) : <p>好朋友还没冒泡，换个昵称找找？</p>)}
      {incoming.length > 0 && <><h4>关注了你</h4>{rows(incoming)}</>}
    </> : <p>先给自己起个昵称，再来找搭子。</p>}
    <p role="status">{status}</p>
  </section>;
}
