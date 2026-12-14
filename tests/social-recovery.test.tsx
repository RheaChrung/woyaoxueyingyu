import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SocialHub } from "@/components/SocialHub";
import { emptyProgress, saveProgress } from "@/lib/progress";
import { loadLearnerBoard, saveLearnerProfile, type Learner } from "@/lib/social";

vi.mock("next/navigation", () => ({ usePathname: () => "/leaderboard" }));

let remote: Learner | null;
let write: ReturnType<typeof vi.fn>;
const tokenKey = "wyxyy.social-token";

beforeEach(() => {
  localStorage.clear();
  remote = null;
  write = vi.fn();
  vi.stubGlobal("fetch", vi.fn(async (_url: string, request: RequestInit) => {
    if (request.method === "PUT") {
      const token = (request.headers as Record<string, string>)["x-profile-token"];
      write(token);
      remote = { code: "AABBCCDDEEFF", ...JSON.parse(String(request.body)) };
    }
    return { ok: true, json: async () => ({ me: remote, friends: [], followers: [], following: [], interactions: [], results: [] }) };
  }));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("recognizes progress without a profile and shows the same balance in the hero and ranking", async () => {
  saveProgress({ ...emptyProgress("crypto"), xp: 85, spentXp: 30 }, localStorage);
  saveProgress({ ...emptyProgress("finance"), xp: 60 }, localStorage);
  saveProgress({ ...emptyProgress("ai"), xp: 21 }, localStorage);

  render(<SocialHub leaderboard />);

  expect(await screen.findByText("学习搭子（我）")).toBeTruthy();
  expect(screen.getByText("136 XP")).toBeTruthy();
  expect(screen.getByText("XP 136")).toBeTruthy();
  expect(screen.queryByText("创建档案 →")).toBeNull();
});

it("recovers nickname, avatar and original token after the server file disappears", async () => {
  const saved = await saveLearnerProfile("测试昵称", 7);
  const token = localStorage.getItem(tokenKey);
  expect(token).toBeTruthy();
  remote = null;
  localStorage.removeItem(tokenKey);
  localStorage.removeItem("wyxyy.avatar");
  saveProgress({ ...emptyProgress("ai"), xp: 136 }, localStorage);

  const restored = await loadLearnerBoard();

  expect(write).toHaveBeenLastCalledWith(token);
  expect(restored.me).toMatchObject({ code: saved.me?.code, name: "测试昵称", avatar: 7, xp: 136 });
  expect(localStorage.getItem("wyxyy.avatar")).toBe("7");
});

it("keeps existing server profile details and corrects stale XP using local progress", async () => {
  remote = { code: "AABBCCDDEEFF", name: "已有昵称", avatar: 7, xp: 200 };
  saveProgress({ ...emptyProgress("finance"), xp: 56, spentXp: 30 }, localStorage);

  expect((await loadLearnerBoard()).me).toMatchObject({ name: "已有昵称", avatar: 7, xp: 26 });
});

it("recovers a legacy avatar even when the old client did not save a nickname", async () => {
  localStorage.setItem(tokenKey, "f".repeat(36));
  localStorage.setItem("wyxyy.avatar", "7");

  expect((await loadLearnerBoard()).me).toMatchObject({ name: "学习搭子", avatar: 7 });
  expect(write).toHaveBeenCalledWith("f".repeat(36));
});

it("only invites a new learner to create a profile when no data can be recovered", async () => {
  render(<SocialHub leaderboard />);

  expect(await screen.findByRole("link", { name: "创建档案 →" })).toBeTruthy();
  expect(write).not.toHaveBeenCalled();
});
