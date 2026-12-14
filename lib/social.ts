"use client";

import { AVATARS } from "@/lib/avatarCatalog";
import { legacyAvatar, rememberOriginalAvatar } from "@/lib/chest";
import { totalSpendableXp } from "@/lib/rewards";
import { studyProgress } from "@/lib/studyProgress";
import { dailyProgress, inspectProgress, keyFor } from "@/lib/progress";
import type { Progress } from "@/lib/types";

const TOKEN_KEY = "wyxyy.social-token";
const PROFILE_KEY = "wyxyy.social-profile";
const AVATAR_KEY = "wyxyy.avatar";
const validToken = (token: string | null): token is string => /^[a-f0-9]{36}$/i.test(token ?? "");
const validAvatar = (index: number) => Number.isInteger(index) && index >= 0 && index < AVATARS.length;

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

function savedProfile(): { token: string; learner: Learner } | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "null");
    if (saved && validToken(saved.token) && typeof saved.learner?.name === "string" &&
      saved.learner.name.trim().length > 0 && saved.learner.name.length <= 20 &&
      validAvatar(saved.learner.avatar) && Number.isSafeInteger(saved.learner.xp) && saved.learner.xp >= 0) {
      return saved;
    }
  } catch { /* unreadable backup */ }
}

function profileToken() {
  const current = localStorage.getItem(TOKEN_KEY);
  if (validToken(current)) return current;
  const token = savedProfile()?.token ??
    Array.from(crypto.getRandomValues(new Uint8Array(18)), byte => byte.toString(16).padStart(2, "0")).join("");
  localStorage.setItem(TOKEN_KEY, token);
  return token;
}

export async function socialRequest(method = "GET", value?: object, query = ""): Promise<FriendBoard> {
  const token = profileToken();
  const response = await fetch(query ? "/api/social?q=" + encodeURIComponent(query) : "/api/social", {
    method,
    cache: "no-store",
    headers: { "Content-Type": "application/json", "x-profile-token": token },
    body: value ? JSON.stringify(value) : undefined,
  });
  const data: FriendBoard & { error?: string } = await response.json();
  if (!response.ok) throw new Error(data.error || "暂时连不上好友榜");
  if (data.me && localStorage.getItem(TOKEN_KEY) === token) {
    const { avatar } = data.me;
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify({ token, learner: data.me }));
      if (localStorage.getItem(AVATAR_KEY) !== String(avatar)) {
        localStorage.setItem(AVATAR_KEY, String(avatar));
        window.dispatchEvent(new Event("learner-avatar"));
      }
      rememberOriginalAvatar(avatar);
    } catch { /* the server board is still available */ }
  }
  return data;
}

function summarizeProgress(tracks: Progress[]) {
  const now = new Date();
  return {
    xp: totalSpendableXp(tracks),
    activity: { date: dailyProgress(tracks[0], now).date, lessons: tracks.reduce((sum, progress) => sum + dailyProgress(progress, now).lessons, 0) },
  };
}

let pendingProfileWrite: Promise<unknown> = Promise.resolve();

function queueProfileWrite<T>(work: () => Promise<T>): Promise<T> {
  const result = pendingProfileWrite.then(work);
  pendingProfileWrite = result.catch(() => undefined);
  return result;
}

export function loadLearnerBoard() {
  return queueProfileWrite(() => reconcileLearner());
}

export function saveLearnerProfile(name: string, avatar: number) {
  return queueProfileWrite(() => reconcileLearner(undefined, { name, avatar }));
}

export function syncLearnerXp(progress: Progress) {
  return queueProfileWrite(async () => {
    if (!validToken(localStorage.getItem(TOKEN_KEY)) && !savedProfile()) return;
    await reconcileLearner(progress);
  }).catch(() => undefined);
}

async function reconcileLearner(latest?: Progress, edit?: Pick<Learner, "name" | "avatar">) {
  const board = await socialRequest();
  const backup = savedProfile();
  const cached = backup?.token === localStorage.getItem(TOKEN_KEY) ? backup?.learner : undefined;
  const tracks = studyProgress(latest);
  const progress = summarizeProgress(tracks);
  const hasLocalSave = !!latest || tracks.some(({ trackId }) =>
    localStorage.getItem(keyFor(trackId)) !== null && !inspectProgress(trackId).corrupted);
  const hasStudied = tracks.some(track => track.xp > 0 || track.completedNodeIds.length > 0 ||
    track.wrongTermIds.length > 0 || track.seenTermIds?.length || track.reviewStars ||
    track.checkInDates?.length || track.lastActiveDate || track.streakCount > 0);
  const equipped = localStorage.getItem(AVATAR_KEY);
  const avatar = equipped === null ? legacyAvatar() ?? -1 : Number(equipped);
  const prior = board.me ?? cached;
  const profile = edit ?? prior ?? (hasStudied || validAvatar(avatar)
    ? { name: "学习搭子", avatar: validAvatar(avatar) ? avatar : 0 }
    : undefined);
  if (!profile) return board;

  const xp = hasLocalSave ? progress.xp : prior?.xp ?? 0;
  const activity = hasLocalSave ? progress.activity : prior?.activity;
  const me = board.me;
  if (me && me.name === profile.name && me.avatar === profile.avatar && me.xp === xp &&
    me.activity?.date === activity?.date && me.activity?.lessons === activity?.lessons) return board;
  return socialRequest("PUT", { name: profile.name, avatar: profile.avatar, xp, activity });
}
