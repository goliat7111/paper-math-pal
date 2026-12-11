import { describe, expect, it } from "vitest";
import { describeOps, findExample } from "./narmast-x";

describe("Närmast X", () => {
  it("exemplet använder bara valda räknesätt", () => {
    const ex = findExample([3, 5, 2], ["+"], 24)!;
    expect(ex.expression).not.toMatch(/[−×÷]/);
    expect(ex.value).toBe(10);
    expect(ex.diff).toBe(14);
  });
  it("exemplet använder alla tärningar en gång", () => {
    const ex = findExample([3, 5, 2, 6], ["+", "−", "×", "÷"], 24)!;
    expect((ex.expression.match(/\d+/g) ?? []).map(Number).sort()).toEqual([2, 3, 5, 6]);
  });
  it("hittar exakt träff när den finns", () => {
    const ex = findExample([3, 5, 2], ["+", "×"], 25)!;
    expect(ex.value).toBe(25);
    expect(ex.diff).toBe(0);
    expect(ex.expression).toContain("(");
  });
  it("utan parenteser följer exemplet räkneordningen", () => {
    const ex = findExample([3, 5, 2], ["+", "×"], 25, false)!;
    expect(ex.expression).not.toMatch(/[()]/);
    // Närmast 25 utan parenteser: 3 × 5 + 2 = 17 eller 5 × 2 + 3 = 13 eller 3 × 2 + 5 = 11, 3 × 5 × 2 = 30
    expect(ex.value).toBe(30);
    const ex2 = findExample([3, 5, 2], ["+", "−", "×"], 13, false)!;
    expect(ex2.value).toBe(13);
    expect(ex2.diff).toBe(0);
  });
  it("beskriver räknesätten i ord", () => {
    expect(describeOps(["×", "+"])).toBe("addition och multiplikation");
  });
});
