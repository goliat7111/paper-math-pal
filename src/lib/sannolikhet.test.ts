import { describe, expect, it } from "vitest";
import { makeProbabilitySheet, PROBABILITY_LEVELS, QUESTIONS_PER_SHEET, reduce, twoDiceCount } from "./sannolikhet";

describe("Sannolikhet", () => {
  it("förkortar bråk", () => {
    expect(reduce(26, 52)).toEqual([1, 2]);
    expect(reduce(4, 52)).toEqual([1, 13]);
    expect(reduce(5, 6)).toEqual([5, 6]);
  });
  it("räknar utfall för två tärningar", () => {
    expect(twoDiceCount((a, b) => a + b === 7)).toBe(6);
    expect(twoDiceCount((a, b) => a === 6 && b === 6)).toBe(1);
    expect(twoDiceCount((a, b) => a + b >= 10)).toBe(6);
  });
  it("ger tio olika frågor med rätt förkortat svar på alla nivåer", () => {
    for (const level of PROBABILITY_LEVELS) for (let seed = 1; seed <= 200; seed++) {
      const sheet = makeProbabilitySheet(level, seed);
      expect(sheet).toHaveLength(QUESTIONS_PER_SHEET);
      expect(new Set(sheet.map((q) => q.text)).size).toBe(QUESTIONS_PER_SHEET);
      for (const q of sheet) {
        expect(q.favourable).toBeGreaterThan(0);
        expect(q.favourable).toBeLessThan(q.total);
        expect(q.answer).toEqual(reduce(q.favourable, q.total));
        if (level === 3) { expect(q.options).toBeNull(); continue; }
        const values = (q.options ?? []).map(([n, d]) => n / d);
        expect(values).toHaveLength(4);
        expect(new Set(values).size).toBe(4);
        expect(values.filter((v) => v === q.favourable / q.total)).toHaveLength(1);
        for (const v of values) { expect(v).toBeGreaterThan(0); expect(v).toBeLessThan(1); }
      }
    }
  });
});
