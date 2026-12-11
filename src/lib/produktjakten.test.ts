import { describe, expect, it } from "vitest";
import {
  BOARD_SIZES,
  describeTables,
  factorPairs,
  makeProductBoard,
  productsForTables,
  seededRandom,
} from "./produktjakten";

const T2_10 = [2, 3, 4, 5, 6, 7, 8, 9, 10];

describe("Produktjakten", () => {
  it("fyller rutnät från 4×4 till 10×10 med produkter ur valda tabeller", () => {
    expect([...BOARD_SIZES]).toEqual([4, 5, 6, 7, 8, 9, 10]);
    const allowed = new Set(productsForTables(T2_10));
    for (const size of BOARD_SIZES) {
      const board = makeProductBoard(size, T2_10, seededRandom(size));
      expect(board).toHaveLength(size * size);
      for (const p of board) expect(allowed.has(p)).toBe(true);
    }
  });
  it("använder bara de valda tabellerna", () => {
    const board = makeProductBoard(6, [5], seededRandom(3));
    for (const p of board) {
      expect(p % 5).toBe(0);
      expect(p).toBeGreaterThanOrEqual(10);
      expect(p).toBeLessThanOrEqual(50);
    }
  });
  it("fördelar produkterna jämnt över spelplanen", () => {
    const board = makeProductBoard(10, [2, 3], seededRandom(7));
    const counts = new Map<number, number>();
    for (const p of board) counts.set(p, (counts.get(p) ?? 0) + 1);
    const values = [...counts.values()];
    expect(counts.size).toBe(productsForTables([2, 3]).length);
    expect(Math.max(...values) - Math.min(...values)).toBeLessThanOrEqual(1);
  });
  it("fördelar återstående rutor jämnt när produkterna inte går jämnt upp", () => {
    const board = makeProductBoard(4, [2], seededRandom(12));
    const counts = new Map<number, number>();
    for (const product of board) counts.set(product, (counts.get(product) ?? 0) + 1);
    const values = [...counts.values()];

    expect(counts.size).toBe(productsForTables([2]).length);
    expect(Math.max(...values) - Math.min(...values)).toBe(1);
  });
  it("samma frö ger samma spelplan, nytt frö en ny", () => {
    const a = makeProductBoard(6, T2_10, seededRandom(1));
    expect(makeProductBoard(6, T2_10, seededRandom(1))).toEqual(a);
    expect(makeProductBoard(6, T2_10, seededRandom(2))).not.toEqual(a);
  });
  it("hittar multiplikationerna som bildar en produkt", () => {
    expect(factorPairs(24, T2_10)).toEqual([
      [3, 8],
      [4, 6],
    ]);
    expect(factorPairs(24, [6])).toEqual([[6, 4]]);
  });
  it("beskriver tabellvalet", () => {
    expect(describeTables(T2_10)).toBe("2–10");
    expect(describeTables([2, 5, 10])).toBe("2, 5 och 10");
    expect(describeTables([7])).toBe("7");
  });
});
