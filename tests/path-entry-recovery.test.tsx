import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import LearnPage from "@/app/learn/[trackId]/page";
import { getPath } from "@/lib/curriculum";
import { clearLessonEntry, hasLessonEntry } from "@/lib/lessonEntry";
import { emptyProgress, loadProgress } from "@/lib/progress";
import type { TrackId } from "@/lib/types";

let trackId: TrackId;
const router = { replace: vi.fn() };
vi.mock("next/navigation", () => ({
  useParams: () => ({ trackId }),
  usePathname: () => "/learn/" + trackId,
  useRouter: () => router,
}));
vi.mock("next/link", () => ({
  default: ({ href, children, onClick, ...props }: React.ComponentProps<"a">) =>
    <a {...props} href={href} onClick={event => { event.preventDefault(); onClick?.(event); }}>{children}</a>,
}));

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  clearLessonEntry();
  vi.unstubAllGlobals();
});

it.each(["crypto", "finance", "ai"] as const)("restores saved %s progress before opening the first lesson from its path", async id => {
  trackId = id;
  const remote = { ...emptyProgress(id), xp: 136 };
  const path = getPath(id);
  vi.stubGlobal("fetch", vi.fn(async (url: string, options?: RequestInit) => ({
    ok: true,
    json: async () => url.endsWith("/path") ? path : options?.method === "PUT" ? null : remote,
  })));

  render(<LearnPage />);

  expect(await screen.findByText("XP 136")).toBeTruthy();
  expect(loadProgress(id).xp).toBe(136);
  fireEvent.click(screen.getByRole("button", { name: /^关卡 1:/ }));
  const start = screen.getByRole("link", { name: "开始" });
  expect(start.getAttribute("href")).toBe(`/lesson/${id}/${path.nodes[0].id}`);
  fireEvent.click(start);
  expect(hasLessonEntry(path.nodes[0].id)).toBe(true);
});
