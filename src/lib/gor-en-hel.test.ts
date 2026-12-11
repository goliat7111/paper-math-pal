import { describe, expect, it } from "vitest";
import {
  BOARD_FRACTIONS,
  DIE_FRACTIONS,
  boardConnections,
  boardPosition,
  makesWhole,
} from "./gor-en-hel";

describe("Gör en hel", () => {
  it("har samma 31 bråkrutor som underlaget och slutar på 3/9", () => {
    expect(BOARD_FRACTIONS).toHaveLength(31);
    expect(BOARD_FRACTIONS.at(-1)).toEqual({ n: 3, d: 9 });
  });

  it("känner igen även förkortade bråk som träffar för tärningens bråk", () => {
    const expected = [
      {
        die: { n: 1, d: 2 },
        squares: [
          { n: 2, d: 4 },
          { n: 4, d: 8 },
          { n: 5, d: 10 },
          { n: 6, d: 12 },
        ],
      },
      {
        die: { n: 1, d: 4 },
        squares: [
          { n: 3, d: 4 },
          { n: 6, d: 8 },
          { n: 9, d: 12 },
        ],
      },
      {
        die: { n: 2, d: 3 },
        squares: [
          { n: 1, d: 3 },
          { n: 2, d: 6 },
          { n: 3, d: 9 },
        ],
      },
      {
        die: { n: 2, d: 5 },
        squares: [
          { n: 3, d: 5 },
          { n: 9, d: 15 },
        ],
      },
    ];
    for (const { die, squares } of expected) {
      for (const square of squares) expect(makesWhole(die, square)).toBe(true);
    }
  });

  it("har minst en ruta för vart och ett av tärningens fyra bråk", () => {
    for (const die of DIE_FRACTIONS) {
      expect(BOARD_FRACTIONS.some((square) => makesWhole(die, square))).toBe(true);
    }
  });

  it("kräver 2/3 för att göra en hel med målrutans 3/9", () => {
    const goal = BOARD_FRACTIONS.at(-1);
    if (!goal) throw new Error("Målrutan saknas");
    expect(makesWhole(goal, { n: 2, d: 3 })).toBe(true);
    for (const die of DIE_FRACTIONS) {
      if (die.n !== 2 || die.d !== 3) expect(makesWhole(goal, die)).toBe(false);
    }
  });

  it("lägger banan i en sammanhängande orm från start till mål", () => {
    expect(boardPosition(0)).toEqual({ row: 1, column: 1 });
    expect(boardPosition(5)).toEqual({ row: 1, column: 6 });
    expect(boardPosition(6)).toEqual({ row: 2, column: 6 });
    expect(boardPosition(31)).toEqual({ row: 6, column: 5 });
  });

  it("kopplar varje cirkel med raka pilar och svänger mellan raderna", () => {
    const connections = boardConnections();
    expect(connections).toHaveLength(BOARD_FRACTIONS.length);
    expect(connections.filter(({ turns }) => turns)).toHaveLength(5);

    for (const { from, to, turns } of connections) {
      if (turns) {
        expect(to.row).toBe(from.row + 1);
        expect(to.column).toBe(from.column);
      } else {
        expect(to.row).toBe(from.row);
        expect(Math.abs(to.column - from.column)).toBe(1);
      }
    }
  });
});
