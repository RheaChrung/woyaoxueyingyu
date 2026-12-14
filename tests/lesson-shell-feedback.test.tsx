import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LessonShell } from "@/components/LessonShell";
import type { Exercise } from "@/lib/exercises/types";

vi.mock("next/navigation", () => ({ usePathname: () => "/lesson/crypto/test" }));

afterEach(cleanup);

const exercise: Exercise = {
  id: "test", kind: "choose_meaning", termId: "btc", prompt: "「Bitcoin」是什么意思？",
  options: ["比特币", "链下", "公开铸造", "自托管"], answer: "比特币",
};

it.each([false, true])("shows the prompt and gives the answer after a wrong choice (review: %s)", review => {
  const onAnswer = vi.fn();
  const props = { hearts: 5, unitLabel: "Unit 1", trackLabel: "Crypto 术语", index: 0, total: 12, exercise, onAnswer, review };
  const { rerender, container } = render(<LessonShell {...props} feedback={null} wrongChoices={[]} locked={false} />);

  expect(screen.getByRole("heading", { name: exercise.prompt })).toBeTruthy();
  expect(container.querySelector(".lesson-paper .question-mascot > svg")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /链下/ }));
  expect(onAnswer).toHaveBeenCalledWith("链下");
  rerender(<LessonShell {...props} feedback={{ correct: false, selected: "链下" }} wrongChoices={["链下"]} locked={false} />);
  expect(screen.getByText("错了！")).toBeTruthy();
  expect(screen.getByText("正确答案：比特币")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /比特币/ }));
  expect(onAnswer).toHaveBeenLastCalledWith("比特币");
  rerender(<LessonShell {...props} feedback={{ correct: true, selected: "比特币" }} wrongChoices={["链下"]} locked />);
  expect(screen.getByRole("status").textContent?.includes("对了！")).toBeTruthy();
});
