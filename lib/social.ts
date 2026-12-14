"use client";

import { spendableXp } from "@/lib/rewards";
import { listTracks } from "@/lib/tracks";
import { dailyProgress, loadProgress } from "@/lib/progress";
import type { Progress } from "@/lib/types";

const TOKEN_KEY = "wyxyy.social-token";
export interface Learner {
  code: string;
  name: string;
  avatar: number;
  xp: number;
  activity?: { date: string; lessons: number };
}
export interface FriendBoard {
  me: Learner | null;
  friends: Learner[];
  following: string[];
  followers: Learner[];
  results: Learner[];
  interactions: { day: string; from: string; to: string; kind: "like" | "cheer" | "team" }[];
}

export async function socialRequest(method = "GET", value?: object, query = ""): Promise<FriendBoard> {
  let token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    token = Array.from(crypto.getRandomValues(new Uint8Array(18)), byte => byte.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(TOKEN_KEY, token);
  }
  const response = await fetch(query ? "/api/social?q=" + encodeURIComponent(query) : "/api/social", {
    method,
    cache: "no-store",
    headers: { "Content-Type": "application/json", "x-profile-token": token },
    body: value ? JSON.stringify(value) : undefined,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "暂时连不上好友榜");
  return data;
}

export function learnerProgress(latest?: Progress) {
  const now = new Date();
  const tracks = listTracks().filter(track => track.available).map(track =>
    latest?.trackId === track.id ? latest : loadProgress(track.id));
  const activity = dailyProgress(tracks[0], now);
  return {
    xp: tracks.reduce((sum, progress) => sum + spendableXp(progress), 0),
    activity: { date: activity.date, lessons: tracks.reduce((sum, progress) => sum + dailyProgress(progress, now).lessons, 0) },
  };
}

let pendingXpSync: Promise<FriendBoard | undefined> = Promise.resolve(undefined);

export function syncLearnerXp(progress: Progress, current?: FriendBoard) {
  pendingXpSync = pendingXpSync.catch(() => undefined).then(() => publishLearnerXp(progress, current));
  return pendingXpSync;
}

async function publishLearnerXp(progress: Progress, current?: FriendBoard): Promise<FriendBoard | undefined> {
  if (!localStorage.getItem(TOKEN_KEY)) return;
  try {
    const board = current ?? await socialRequest();
    if (!board.me) return board;
    const { xp, activity } = learnerProgress(progress);
    if (board.me.xp === xp && board.me.activity?.date === activity.date && board.me.activity.lessons === activity.lessons) return board;
    return await socialRequest("PUT", { ...board.me, xp, activity });
  } catch {
    return current;
  }
}
