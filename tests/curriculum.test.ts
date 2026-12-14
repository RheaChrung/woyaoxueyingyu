import { describe, it, expect } from "vitest";
import {
  getTerms,
  getTermById,
  getPath,
  getLesson,
  getNode,
  getUnit,
} from "@/lib/curriculum";

describe("crypto terms", () => {
  it("has 600 terms", () => {
    expect(getTerms("crypto").length).toBe(600);
  });

  it("every term has id en zh track", () => {
    for (const t of getTerms("crypto")) {
      expect(t.id).toBeTruthy();
      expect(t.en).toBeTruthy();
      expect(t.zh).toBeTruthy();
      expect(t.track).toBe("crypto");
    }
  });

  it("getTermById finds bitcoin", () => {
    const t = getTermById("term-bitcoin");
    expect(t?.en.toLowerCase()).toBe("bitcoin");
    expect(t?.zh).toContain("比特");
  });
});


describe("crypto path", () => {
  it("has 60 numbered nodes 1..60", () => {
    const { nodes } = getPath("crypto");
    expect(nodes).toHaveLength(60);
    expect(nodes.map((n) => n.index)).toEqual(
      Array.from({ length: 60 }, (_, i) => i + 1),
    );
  });

  it("node labels data never store Wallet/DeFi as id/index substitutes", () => {
    const { nodes } = getPath("crypto");
    for (const n of nodes) {
      expect(n.id).toMatch(/^node-\d+$/);
      expect(String(n.index)).toMatch(/^\d+$/);
    }
  });

  it("has 60 complete lessons with 10 new terms each", () => {
    for (let i = 1; i <= 60; i++) {
      const id = `lesson-${String(i).padStart(2, "0")}`;
      const lesson = getLesson(id);
      expect(lesson, id).toBeTruthy();
      expect(lesson!.exercisePlan.length).toBeGreaterThanOrEqual(10);
      expect(lesson!.termIds.length).toBe(10);
    }
  });

  it("getNode returns lesson type for node-1", () => {
    expect(getNode("node-1")?.type).toBe("lesson");
    expect(getNode("node-1")?.lessonId).toBe("lesson-01");
  });
});


describe("crypto path structure", () => {
  it("has 12 sections and 12 units, consistent both ways", () => {
    const { sections, units, nodes } = getPath("crypto");
    expect(sections).toHaveLength(12);
    expect(sections.map((s) => s.order)).toEqual(Array.from({ length: 12 }, (_, i) => i + 1));
    expect(units).toHaveLength(12);
    const sectionIds = new Set(sections.map((s) => s.id));
    const seen: string[] = [];
    for (const u of units) {
      expect(sectionIds.has(u.sectionId)).toBe(true);
      expect(u.title).toBeTruthy();
      expect(u.subtitle).toBeTruthy();
      expect(u.nodeIds.length).toBeGreaterThan(0);
      for (const nid of u.nodeIds) {
        expect(nodes.find((n) => n.id === nid)?.unitId, nid).toBe(u.id);
        seen.push(nid);
      }
    }
    expect(seen).toEqual(nodes.map((n) => n.id));
    expect(getUnit("unit-1")?.id).toBe("unit-1");
    expect(getUnit("unit-404")).toBeUndefined();
  });

  it("ends each unit with a lesson marked as a unit test", () => {
    const { units } = getPath("crypto");
    for (const unit of units) {
      for (const [index, id] of unit.nodeIds.entries()) {
        expect(getNode(id)?.type).toBe(index === unit.nodeIds.length - 1 ? "unit_test" : "lesson");
      }
    }
  });

  it("links all 60 nodes to published lessons", () => {
    const { nodes } = getPath("crypto");
    nodes.forEach((node, index) => {
      expect(node.locked).toBe(false);
      expect(node.lessonId).toBe(`lesson-${String(index + 1).padStart(2, "0")}`);
    });
  });

  it("publishes 600 AI terms across 10 sequential units", () => {
    const { units, nodes } = getPath("ai");
    expect(units).toHaveLength(10);
    expect(units.every(unit => unit.nodeIds.length === 6)).toBe(true);
    expect(nodes).toHaveLength(60);
    const ids = nodes.flatMap(node => {
      expect(getNode(node.id)).toBe(node);
      expect(getUnit(node.unitId)?.nodeIds).toContain(node.id);
      const lesson = getLesson(node.lessonId!)!;
      expect(lesson.termIds).toHaveLength(10);
      expect(lesson.exercisePlan).toHaveLength(12);
      return lesson.termIds;
    });
    expect(new Set(ids).size).toBe(600);
    expect(new Set(ids)).toEqual(new Set(getTerms("ai").map(term => term.id)));
  });
});

describe("crypto lessons content", () => {
  const KINDS = ["choose_meaning", "match_pairs", "scenario"];
  const lessons = Array.from({ length: 60 }, (_, i) =>
    getLesson(`lesson-${String(i + 1).padStart(2, "0")}`),
  );

  it("each lesson has 10-12 exercises mixing recognition, matching and context", () => {
    for (const l of lessons) {
      expect(l).toBeTruthy();
      expect(l!.exercisePlan.length).toBeGreaterThanOrEqual(10);
      expect(l!.exercisePlan.length).toBeLessThanOrEqual(12);
      const kinds = new Set(l!.exercisePlan.map((e) => e.kind));
      for (const k of KINDS) expect(kinds.has(k as never), `${l!.id} missing ${k}`).toBe(true);
    }
  });

  it("every exercise references existing crypto terms", () => {
    for (const l of lessons) {
      for (const t of l!.termIds) expect(getTermById(t), `${l!.id} ${t}`).toBeTruthy();
      for (const e of l!.exercisePlan) {
        const refs = [...(e.termId ? [e.termId] : []), ...(e.termIds ?? [])];
        expect(refs.length, `${l!.id} ${e.kind}`).toBeGreaterThan(0);
        if (e.kind === "match_pairs") expect(e.termIds!.length).toBeGreaterThanOrEqual(2);
        for (const r of refs) expect(getTermById(r), `${l!.id} ${r}`).toBeTruthy();
      }
    }
  });

  it("introduces exactly 10 new terms per lesson and covers the whole bank", () => {
    const vocabulary = new Set(getTerms("crypto").map((t) => t.id));
    const introduced = new Set<string>();
    for (const l of lessons) {
      expect(l!.termIds.length).toBe(10);
      for (const t of l!.termIds) {
        expect(introduced.has(t), `${l!.id} repeats ${t}`).toBe(false);
        expect(vocabulary.has(t), `${l!.id} unknown term ${t}`).toBe(true);
        introduced.add(t);
      }
    }
    expect(introduced).toEqual(vocabulary);
  });

  it("exercises only use terms introduced by this or earlier lessons", () => {
    const introduced = new Set<string>();
    for (const l of lessons) {
      for (const t of l!.termIds) introduced.add(t);
      for (const e of l!.exercisePlan) {
        const refs = [...(e.termId ? [e.termId] : []), ...(e.termIds ?? [])];
        for (const r of refs) expect(introduced.has(r), `${l!.id} uses future ${r}`).toBe(true);
      }
    }
  });

  it("later lessons review older terms", () => {
    for (const l of lessons.slice(1)) {
      const own = new Set(l!.termIds);
      const refs = l!.exercisePlan.flatMap((e) => [
        ...(e.termId ? [e.termId] : []),
        ...(e.termIds ?? []),
      ]);
      expect(refs.some((r) => !own.has(r)), `${l!.id} has no review`).toBe(true);
    }
  });
});
