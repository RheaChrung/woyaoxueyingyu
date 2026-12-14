import { describe, it, expect, beforeEach } from "vitest";
import {
  emptyProgress,
  loadProgress,
  saveProgress,
  resetProgress,
  markNodeComplete,
  addWrongTerm,
  inspectProgress,
} from "@/lib/progress";
import { MAX_HEARTS } from "@/lib/types";

class MemoryStorage implements Storage {
  private store = new Map<string, string>();
  get length() {
    return this.store.size;
  }
  clear() {
    this.store.clear();
  }
  getItem(key: string) {
    return this.store.has(key) ? this.store.get(key)! : null;
  }
  key(index: number) {
    return [...this.store.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.store.delete(key);
  }
  setItem(key: string, value: string) {
    this.store.set(key, value);
  }
}

describe("progress", () => {
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
  });

  it("emptyProgress starts with max hearts and zero xp", () => {
    const p = emptyProgress("crypto");
    expect(p.hearts).toBe(MAX_HEARTS);
    expect(p.xp).toBe(0);
    expect(p.completedNodeIds).toEqual([]);
    expect(p.streakCount).toBe(0);
    expect(p.lastActiveDate).toBeNull();
  });

  it("save then load round-trips", () => {
    const p = emptyProgress("crypto");
    p.xp = 40;
    saveProgress(p, storage);
    const loaded = loadProgress("crypto", storage);
    expect(loaded.xp).toBe(40);
  });

  it("corrupt JSON falls back to empty and does not throw", () => {
    storage.setItem("wyxyy.progress.v1:crypto", "{not-json");
    const loaded = loadProgress("crypto", storage);
    expect(loaded.xp).toBe(0);
    expect(loaded.trackId).toBe("crypto");
  });

  it("markNodeComplete is idempotent", () => {
    let p = emptyProgress("crypto");
    p = markNodeComplete(p, "n1");
    p = markNodeComplete(p, "n1");
    expect(p.completedNodeIds).toEqual(["n1"]);
  });

  it("addWrongTerm dedupes", () => {
    let p = emptyProgress("crypto");
    p = addWrongTerm(p, "t1");
    p = addWrongTerm(p, "t1");
    expect(p.wrongTermIds).toEqual(["t1"]);
  });

  it("resetProgress clears storage entry", () => {
    saveProgress({ ...emptyProgress("crypto"), xp: 99 }, storage);
    const p = resetProgress("crypto", storage);
    expect(p.xp).toBe(0);
    expect(loadProgress("crypto", storage).xp).toBe(0);
  });

  describe("inspectProgress (corrupt detection)", () => {
    const key = "wyxyy.progress.v1:crypto";

    it("missing entry is not corrupt", () => {
      const r = inspectProgress("crypto", storage);
      expect(r.corrupted).toBe(false);
      expect(r.progress.hearts).toBe(MAX_HEARTS);
    });

    it("invalid JSON is corrupt and falls back to empty", () => {
      storage.setItem(key, "{not-json");
      const r = inspectProgress("crypto", storage);
      expect(r.corrupted).toBe(true);
      expect(r.progress).toEqual(emptyProgress("crypto"));
    });

    it("non-object JSON is corrupt", () => {
      for (const raw of ["null", "42", '"str"', "[1,2]"]) {
        storage.setItem(key, raw);
        expect(inspectProgress("crypto", storage).corrupted).toBe(true);
      }
    });

    it("wrong trackId is corrupt", () => {
      storage.setItem(key, JSON.stringify({ ...emptyProgress("crypto"), trackId: "finance" }));
      expect(inspectProgress("crypto", storage).corrupted).toBe(true);
    });

    it("bad field types / ranges are corrupt", () => {
      const base = emptyProgress("crypto");
      const bad = [
        { ...base, hearts: 9 },
        { ...base, hearts: -1 },
        { ...base, hearts: "3" },
        { ...base, xp: -5 },
        { ...base, completedNodeIds: "node-1" },
        { ...base, wrongTermIds: [1] },
        { ...base, lastActiveDate: "yesterday" },
      ];
      for (const b of bad) {
        storage.setItem(key, JSON.stringify(b));
        const r = inspectProgress("crypto", storage);
        expect(r.corrupted).toBe(true);
        expect(r.progress).toEqual(base);
      }
    });

    it("valid entry (even missing optional fields) is not corrupt", () => {
      storage.setItem(key, JSON.stringify({ trackId: "crypto", completedNodeIds: ["node-1"], xp: 12 }));
      const r = inspectProgress("crypto", storage);
      expect(r.corrupted).toBe(false);
      expect(r.progress.xp).toBe(12);
      expect(r.progress.completedNodeIds).toEqual(["node-1"]);
      expect(r.progress.hearts).toBe(MAX_HEARTS);
      expect(r.progress.wrongTermIds).toEqual([]);
    });

    it("resetProgress replaces a corrupt entry with valid empty progress", () => {
      storage.setItem(key, "{not-json");
      resetProgress("crypto", storage);
      expect(inspectProgress("crypto", storage).corrupted).toBe(false);
    });
  });
});

it("persists the best stars per node and counts each completed lesson for the day", () => {
  const today = new Date(2026, 11, 9, 12);
  const threeStars = markNodeComplete(emptyProgress("crypto"), "node-1", 3, today);
  const replayed = markNodeComplete(threeStars, "node-1", 1, today);
  const store = new MemoryStorage();
  saveProgress(replayed, store);
  const loaded = inspectProgress("crypto", store).progress;
  expect(loaded.completedNodeIds).toEqual(["node-1"]);
  expect(loaded.nodeStars).toEqual({ "node-1": 3 });
  expect(loaded.daily).toEqual({ date: "2026-12-09", lessons: 2, perfect: 1, chestClaimed: false });
});
