import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResultShare } from "@/components/ResultShare";
import { LessonSummary } from "@/components/LessonSummary";

const text = "我在「我要学英语」连胜 1 天！解锁「刚点着」";
const url = "https://woyaoxueyingyu.vercel.app";

function clickShare() {
  render(<ResultShare days={1} />);
  fireEvent.click(screen.getByRole("button", { name: "分享连胜" }));
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("lesson result sharing", () => {
  it("keeps lesson destinations on the summary without a duplicate share control", () => {
    const retry = vi.fn();
    render(<LessonSummary trackId="crypto" xpGained={20} correct={12} total={12} wrongTerms={[]}
      stars={3} nextHref="/lesson/crypto/next" onRetry={retry} onCelebrationClose={vi.fn()} />);

    expect(screen.queryByRole("button", { name: "分享连胜" })).toBeNull();
    expect(screen.getByRole("link", { name: "下一节课" }).getAttribute("href")).toBe("/lesson/crypto/next");
    expect(screen.getByRole("link", { name: "回首页" }).getAttribute("href")).toBe("/learn/crypto");
    fireEvent.click(screen.getByRole("button", { name: "重做本课" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("shares the day-one result with the public URL through the system", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn();
    vi.stubGlobal("navigator", { share, clipboard: { writeText } });

    clickShare();

    await waitFor(() => expect(share).toHaveBeenCalledWith({ text, url }));
    expect(writeText).not.toHaveBeenCalled();
  });

  it("copies the result when system sharing is unavailable", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });

    clickShare();

    await screen.findByText("已复制连胜文案和链接");
    expect(writeText).toHaveBeenCalledWith(`${text}\n${url}`);
  });

  it("shows selectable text when sharing and clipboard access fail", async () => {
    const share = vi.fn().mockRejectedValue(new Error("Sharing blocked"));
    const writeText = vi.fn().mockRejectedValue(new Error("Clipboard blocked"));
    vi.stubGlobal("navigator", { share, clipboard: { writeText } });

    clickShare();

    const field = await screen.findByRole<HTMLTextAreaElement>("textbox", { name: "长按或选中文案复制" });
    expect(field.value).toBe(`${text}\n${url}`);
  });

  it("does not copy the result when the user cancels system sharing", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("Cancelled", "AbortError"));
    const writeText = vi.fn();
    vi.stubGlobal("navigator", { share, clipboard: { writeText } });

    clickShare();

    await waitFor(() => expect(share).toHaveBeenCalledOnce());
    expect(writeText).not.toHaveBeenCalled();
  });
});
