import { describe, it, expect } from "vitest";
import { scoreAnswer } from "@/lib/exercises/score";
import type { Exercise } from "@/lib/exercises/types";

describe("scoreAnswer", () => {
  const choose: Exercise = {
    id: "e1",
    kind: "choose_meaning",
    termId: "term-bitcoin",
    prompt: "Bitcoin",
    options: ["比特币", "以太坊", "瓦斯费", "貔貅盘"],
    answer: "比特币",
  };

  it("scores choose_meaning", () => {
    expect(scoreAnswer(choose, "比特币").correct).toBe(true);
    expect(scoreAnswer(choose, "以太坊").correct).toBe(false);
  });

  it("scores spell case-insensitively", () => {
    const spell: Exercise = {
      id: "e2",
      kind: "spell",
      termId: "term-bitcoin",
      promptZh: "比特币",
      answer: "Bitcoin",
    };
    expect(scoreAnswer(spell, "bitcoin").correct).toBe(true);
  });

  it("scores match_pairs", () => {
    const match: Exercise = {
      id: "e3",
      kind: "match_pairs",
      pairs: [
        { left: "Bitcoin", right: "比特币", termId: "term-bitcoin" },
        { left: "Ethereum", right: "以太坊", termId: "term-ethereum" },
      ],
    };
    expect(
      scoreAnswer(match, { Bitcoin: "比特币", Ethereum: "以太坊" }).correct,
    ).toBe(true);
  });
});

describe("scoreAnswer edge cases", () => {
  it("scores scenario by selected option", () => {
    const sc: Exercise = {
      id: "s",
      kind: "scenario",
      termId: "term-ethereum",
      story: "…",
      options: ["Ethereum", "Bitcoin", "Wallet", "Blockchain"],
      answer: "Ethereum",
    };
    expect(scoreAnswer(sc, "Ethereum").correct).toBe(true);
    expect(scoreAnswer(sc, "Wallet").correct).toBe(false);
  });

  it("fill_blank is case-insensitive and trims", () => {
    const fb: Exercise = {
      id: "f",
      kind: "fill_blank",
      termId: "term-blockchain",
      sentence: "____ 是账本",
      answer: "Blockchain",
    };
    expect(scoreAnswer(fb, "  blockchain ").correct).toBe(true);
    expect(scoreAnswer(fb, "bitcoin").correct).toBe(false);
  });

  it("spell wrong answer is incorrect", () => {
    const sp: Exercise = {
      id: "sp",
      kind: "spell",
      termId: "term-bitcoin",
      promptZh: "…",
      answer: "Bitcoin",
    };
    expect(scoreAnswer(sp, "bitcon").correct).toBe(false);
  });

  it("match_pairs fails on swapped, partial, or invalid input", () => {
    const m: Exercise = {
      id: "m",
      kind: "match_pairs",
      pairs: [
        { left: "Bitcoin", right: "比特币", termId: "term-bitcoin" },
        { left: "Ethereum", right: "以太坊", termId: "term-ethereum" },
      ],
    };
    expect(scoreAnswer(m, { Bitcoin: "以太坊", Ethereum: "比特币" }).correct).toBe(false);
    expect(scoreAnswer(m, { Bitcoin: "比特币" }).correct).toBe(false);
    expect(scoreAnswer(m, null).correct).toBe(false);
    expect(scoreAnswer(m, "Bitcoin").correct).toBe(false);
  });
});
