export type Fraction = { n: number; d: number };

const f = (n: number, d: number): Fraction => ({ n, d });

/** Tärningens fyra bråksidor. Övriga sidor är "Slå igen" och "Stå över ett slag". */
export const DIE_FRACTIONS = [f(1, 2), f(1, 4), f(2, 3), f(2, 5)] as const;

/** Bråken längs banan, från start till och med målrutan. */
export const BOARD_FRACTIONS = [
  f(3, 6),
  f(1, 3),
  f(4, 6),
  f(3, 5),
  f(2, 4),
  f(3, 9),
  f(2, 6),
  f(4, 8),
  f(2, 3),
  f(1, 2),
  f(2, 6),
  f(5, 10),
  f(4, 6),
  f(1, 2),
  f(9, 12),
  f(1, 3),
  f(1, 2),
  f(5, 10),
  f(9, 15),
  f(2, 6),
  f(3, 4),
  f(3, 5),
  f(1, 3),
  f(6, 12),
  f(1, 2),
  f(9, 15),
  f(4, 8),
  f(6, 8),
  f(6, 12),
  f(1, 3),
  f(3, 9),
] as const;

/** Sant när två bråk tillsammans är exakt en hel. */
export function makesWhole(a: Fraction, b: Fraction) {
  return a.n * b.d + b.n * a.d === a.d * b.d;
}

/** Placerar banan som en orm: första raden åt höger, nästa åt vänster. */
export function boardPosition(index: number, columns = 6) {
  const row = Math.floor(index / columns);
  const offset = index % columns;
  return {
    row: row + 1,
    column: row % 2 === 0 ? offset + 1 : columns - offset,
  };
}

export function boardConnections(columns = 6) {
  return Array.from({ length: BOARD_FRACTIONS.length }, (_, index) => {
    const from = boardPosition(index, columns);
    const to = boardPosition(index + 1, columns);
    return { from, to, turns: from.row !== to.row };
  });
}
