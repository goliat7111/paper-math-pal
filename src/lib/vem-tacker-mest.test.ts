import { describe, expect, it } from "vitest";
import { COVER_ROUNDS, rectangleArea } from "./vem-tacker-mest";

describe("Vem täcker mest?", () => {
  it("ger exakt åtta kast per elev", () => {
    expect(COVER_ROUNDS).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });
  it("ger åtta täckta rutor när tärningarna visar 2 och 4", () => {
    expect(rectangleArea(2, 4)).toBe(8);
    expect(rectangleArea(4, 2)).toBe(8);
  });
  it("räknar arean för alla möjliga tärningskast", () => {
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
      expect(rectangleArea(a, b)).toBe(Array.from({ length: a }, () => b).reduce((s, n) => s + n, 0));
    }
    expect(() => rectangleArea(0, 4)).toThrow();
    expect(() => rectangleArea(7, 4)).toThrow();
  });
});