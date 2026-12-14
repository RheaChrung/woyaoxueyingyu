import type { PathNode, Unit } from "@/lib/types";

export function visibleUnits(units: Unit[], completedNodeIds: string[]): Unit[] {
  const completed = new Set(completedNodeIds);
  const next = units.findIndex(unit => !unit.nodeIds.every(id => completed.has(id)));
  return next === -1 ? units : units.slice(0, next + 1);
}

export function canEnterUnitLesson(node: PathNode, units: Unit[], completedNodeIds: string[]): boolean {
  return !node.locked && Boolean(node.lessonId) &&
    visibleUnits(units, completedNodeIds).some(unit => unit.nodeIds.includes(node.id));
}
