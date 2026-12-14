import { describe, expect, it } from "vitest";
import { getPath } from "@/lib/curriculum";
import { canEnterUnitLesson, visibleUnits } from "@/lib/unitUnlock";

const { nodes, units } = getPath("crypto");
const secondUnitLesson = nodes.find(node => node.unitId === units[1].id)!;

describe("unit unlocks", () => {
  it("shows only the first unit on a fresh save", () => {
    expect(visibleUnits(units, [])).toEqual(units.slice(0, 1));
    expect(canEnterUnitLesson(secondUnitLesson, units, [])).toBe(false);
  });

  it("requires every lesson in the previous unit even with out-of-order older progress", () => {
    const partial = [...units[0].nodeIds.slice(1), ...units[1].nodeIds];
    expect(visibleUnits(units, partial)).toEqual(units.slice(0, 1));
    expect(canEnterUnitLesson(secondUnitLesson, units, partial)).toBe(false);
    expect(visibleUnits(units, units[0].nodeIds)).toEqual(units.slice(0, 2));
    expect(canEnterUnitLesson(secondUnitLesson, units, units[0].nodeIds)).toBe(true);
  });

  it("keeps all completed units visible", () => {
    expect(visibleUnits(units, nodes.map(node => node.id))).toEqual(units);
  });
});
