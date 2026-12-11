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
  it("beskriver räknesätten i ord", () => {
    expect(describeOps(["×", "+"])).toBe("addition och multiplikation");
  });
});
