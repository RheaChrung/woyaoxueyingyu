import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import Tracks from "@/app/tracks/page";
import Friends from "@/app/friends/page";
import Profile from "@/app/profile/page";
import Settings from "@/app/settings/page";
import Streak from "@/app/streak/page";
import MapPage from "@/app/map/page";
import FinanceMap from "@/app/map/finance/page";
import AiMap from "@/app/map/ai/page";
import { LessonPlayer } from "@/components/LessonPlayer";
import { getLesson, getPath, getTerms } from "@/lib/curriculum";
import { generateExercises } from "@/lib/exercises/generate";
import { generateReview, learnedTerms } from "@/lib/exercises/review";
import { loadProgress } from "@/lib/progress";
import { clearLessonEntry, markLessonEntry } from "@/lib/lessonEntry";

const path = getPath("crypto");
const node = path.nodes[0];
const lesson = getLesson(node.lessonId!)!;
const terms = getTerms("crypto");
const router = { replace: vi.fn() };
const redirect = vi.fn();
vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirect(url),
  useParams: () => ({ nodeId: node.id, trackId: "crypto" }),
  usePathname: () => "/tracks",
  useRouter: () => router,
}));
vi.mock("@/lib/answerSound", () => ({ playAnswerSound: vi.fn() }));
afterEach(() => {
  cleanup();
  clearLessonEntry();
  localStorage.clear();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("opens the home redirect, tracks and four bottom navigation destinations", () => {
  Home();
  expect(redirect).toHaveBeenCalledWith("/learn/crypto");
  render(<Tracks />);
  for (const track of ["crypto", "finance", "ai"]) expect(document.querySelector(`a[href="/learn/${track}"]`)).toBeTruthy();
  const nav = within(screen.getByRole("navigation", { name: "主要导航" }));
  for (const [label, href] of [["首页", "/learn/crypto"], ["课程", "/tracks"], ["进度", "/map"], ["我的", "/profile"]]) {
    expect(nav.getByRole("link", { name: label }).getAttribute("href")).toBe(href);
  }
});

it.each([["Crypto 学习地图", MapPage], ["金融学习地图", FinanceMap], ["AI 学习地图", AiMap]] as const)("opens the %s map and filters its glossary", (label, Page) => {
  render(<Page />);
  expect(screen.getByRole("heading", { name: label })).toBeTruthy();
  fireEvent.click(screen.getByText("查术语"));
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "zzzzzzzzzz" } });
  expect(screen.getByRole("status").textContent).toBe("词库暂未收录这个词");
});

it("renders friends and profile with the same existing learner", async () => {
  const board = { me: { code: "AABBCCDDEEFF", name: "测试昵称", avatar: 7, xp: 136 }, friends: [], following: [], followers: [], interactions: [], results: [] };
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => board })));
  const first = render(<Friends />);
  expect(await screen.findByText("互相关注后，好友就会出现在这里。")).toBeTruthy();
  first.unmount();
  render(<Profile />);
  await screen.findByText("AABBCCDDEEFF");
  expect(screen.getByDisplayValue("测试昵称")).toBeTruthy();
});

it("opens and changes sound settings and moves through the streak calendar", async () => {
  const first = render(<Settings />);
  const auto = screen.getByRole("checkbox", { name: /自动朗读/ }) as HTMLInputElement;
  fireEvent.click(auto);
  expect(auto.checked).toBe(false);
  first.unmount();
  render(await Streak({ searchParams: Promise.resolve({}) }));
  const initial = screen.getByRole("heading", { name: /月 ·/ }).textContent;
  fireEvent.click(screen.getByRole("button", { name: "上个月" }));
  expect(screen.getByRole("heading", { name: /月 ·/ }).textContent).not.toBe(initial);
});

it("finishes Unit 1 and a review with the real exercise generator", async () => {
  vi.spyOn(Math, "random").mockReturnValue(0.4);
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
  vi.stubGlobal("fetch", vi.fn(async (url: string) => ({
    ok: true,
    json: async () => url.endsWith("/path") ? path : url.endsWith("/terms") ? terms : lesson,
  })));
  async function answer(exercises: ReturnType<typeof generateExercises>) {
    vi.useFakeTimers();
    for (const exercise of exercises) {
      if (exercise.kind === "match_pairs") {
        for (const pair of exercise.pairs) {
          fireEvent.click(screen.getByRole("button", { name: pair.left }));
          fireEvent.click(screen.getByRole("button", { name: pair.right }));
        }
      } else if (exercise.kind === "choose_meaning" || exercise.kind === "scenario") {
        fireEvent.click(screen.getByText(exercise.answer, { selector: ".answer-copy" }));
      } else {
        throw Error("Unexpected exercise kind " + exercise.kind);
      }
      await act(async () => { await vi.advanceTimersByTimeAsync(550); });
    }
    vi.useRealTimers();
  }
  markLessonEntry(node.id, false);
  const first = render(<LessonPlayer />);
  await screen.findByText("「Bitcoin」是什么意思？");
  await answer(generateExercises(lesson, () => 0.4, terms));
  expect(screen.getByRole("dialog")).toBeTruthy();
  expect(screen.getByText("哇！连胜 1 天！")).toBeTruthy();
  expect(screen.getAllByRole("button", { name: "分享一下" })).toHaveLength(1);
  expect(screen.queryByText("分享连胜")).toBeNull();
  expect(document.querySelector(".result-actions a")?.textContent).toBe("下一节课");
  expect(loadProgress("crypto").completedNodeIds).toContain(node.id);
  first.unmount();
  markLessonEntry(node.id, false);
  render(<LessonPlayer review />);
  await screen.findByText("复习拿星");
  await answer(generateReview(lesson, terms, learnedTerms(loadProgress("crypto")), () => 0.4));
  expect(screen.getByRole("heading", { name: "复习完成！" })).toBeTruthy();
  expect(loadProgress("crypto").reviewStars).toBe(1);
}, 10000);
