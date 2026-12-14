import { describe, it, expect, beforeEach } from "vitest";
import { markLessonEntry, hasLessonEntry, clearLessonEntry } from "@/lib/lessonEntry";

describe("lesson entry marker (mid-lesson refresh → path)", () => {
  beforeEach(() => clearLessonEntry());

  it("fresh page load has no entry (refresh → back to path)", () => {
    expect(hasLessonEntry("node-1")).toBe(false);
  });

  it("clicking 开始 marks only that node", () => {
    markLessonEntry("node-3");
    expect(hasLessonEntry("node-3")).toBe(true);
    expect(hasLessonEntry("node-4")).toBe(false);
  });

  it("reading does not consume the marker (StrictMode double effect)", () => {
    markLessonEntry("node-3");
    expect(hasLessonEntry("node-3")).toBe(true);
    expect(hasLessonEntry("node-3")).toBe(true);
  });
});
