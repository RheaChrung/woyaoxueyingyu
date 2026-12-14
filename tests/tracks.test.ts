import { describe, it, expect } from "vitest";
import { listTracks, getTrack, APP_NAME } from "@/lib/tracks";

describe("tracks", () => {
  it("APP_NAME is 我要学英语", () => {
    expect(APP_NAME).toBe("我要学英语");
  });

  it("lists crypto and finance available with AI locked", () => {
    const tracks = listTracks();
    expect(tracks.map(t => [t.id, t.name])).toEqual([
      ["crypto", "Crypto 术语"],
      ["finance", "金融术语"],
      ["ai", "AI 人工智能术语"],
    ]);
    const crypto = tracks.find((t) => t.id === "crypto");
    expect(crypto?.available).toBe(true);
    expect(tracks.filter(t => t.available).map(t => t.id)).toEqual(["crypto", "finance", "ai"]);
  });

  it("getTrack returns crypto meta", () => {
    expect(getTrack("crypto")?.name).toContain("Crypto");
  });
});
