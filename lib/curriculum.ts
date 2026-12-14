import aiTerms from "@/data/ai/terms.json";
import aiPath from "@/data/ai/path.json";
import aiLessons from "@/data/ai/lessons.json";
import termsJson from "@/data/crypto/terms.json";
import pathJson from "@/data/crypto/path.json";
import lessonsJson from "@/data/crypto/lessons.json";
import financeTerms from "@/data/finance/terms.json";
import financePath from "@/data/finance/path.json";
import financeLessons from "@/data/finance/lessons.json";
import type { Lesson, PathNode, Section, Term, TrackId, Unit } from "@/lib/types";

const terms = [...termsJson, ...financeTerms, ...aiTerms] as Term[];
const path = pathJson as {
  sections: Section[];
  units: Unit[];
  nodes: PathNode[];
};
const lessons = [...lessonsJson, ...financeLessons, ...aiLessons] as Lesson[];

const EMPTY_PATH = { sections: [], units: [], nodes: [] };

export function getTerms(trackId: TrackId): Term[] {
  return terms.filter((t) => t.track === trackId);
}

export function getTermById(id: string): Term | undefined {
  return terms.find((t) => t.id === id);
}

export function getPath(trackId: TrackId): {
  sections: Section[];
  units: Unit[];
  nodes: PathNode[];
} {
  if (trackId === "ai") return aiPath as typeof path;
  if (trackId === "finance") return financePath as typeof path;
  return trackId === "crypto" ? path : EMPTY_PATH;
}

export function getLesson(lessonId: string): Lesson | undefined {
  return lessons.find((l) => l.id === lessonId);
}

function trackForId(id: string): TrackId {
  if (id.startsWith("ai-")) return "ai";
  return id.startsWith("finance-") ? "finance" : "crypto";
}

export function getNode(nodeId: string): PathNode | undefined {
  return getPath(trackForId(nodeId)).nodes.find(n => n.id === nodeId);
}

export function getUnit(unitId: string): Unit | undefined {
  return getPath(trackForId(unitId)).units.find(u => u.id === unitId);
}
