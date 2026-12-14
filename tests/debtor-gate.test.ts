import { describe, it, expect } from "vitest";
import { nextDebtorGate, shouldShowDebtorGate, getDebtorView } from "@/lib/debtor";

describe("debtor dismiss race (returned screen)", () => {
  it("dismissing a debt stage shows returned without closing the gate", () => {
    const next = nextDebtorGate("miss_7", { justReturned: false, dismissedDebt: false });
    expect(next).toEqual({ justReturned: true, dismissedDebt: false });
  });

  it("dismissing day/night nudges also leads to returned", () => {
    expect(nextDebtorGate("day_nudge", { justReturned: false, dismissedDebt: false }).justReturned).toBe(true);
    expect(nextDebtorGate("night_debt", { justReturned: false, dismissedDebt: false }).dismissedDebt).toBe(false);
  });

  it("dismissing the returned screen closes the gate", () => {
    const next = nextDebtorGate("returned", { justReturned: true, dismissedDebt: false });
    expect(next.dismissedDebt).toBe(true);
  });
});

describe("shouldShowDebtorGate", () => {
  const debt = getDebtorView("miss_3");
  const checked = getDebtorView("checked_in");

  it("shows debt fullscreen until dismissed", () => {
    expect(shouldShowDebtorGate(debt, { dismissedDebt: false, corrupted: false })).toBe(true);
    expect(shouldShowDebtorGate(debt, { dismissedDebt: true, corrupted: false })).toBe(false);
  });

  it("never shows for checked_in", () => {
    expect(shouldShowDebtorGate(checked, { dismissedDebt: false, corrupted: false })).toBe(false);
  });

  it("corrupt banner takes precedence until reset", () => {
    expect(shouldShowDebtorGate(debt, { dismissedDebt: false, corrupted: true })).toBe(false);
    expect(shouldShowDebtorGate(debt, { dismissedDebt: false, corrupted: false })).toBe(true);
  });
});
