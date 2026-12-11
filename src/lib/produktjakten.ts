/** Produktjakten: fyra-i-rad med produkter ur multiplikationstabellerna. */

export const ALL_TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const BOARD_SIZES = [4, 5, 6, 7, 8, 9, 10] as const;

/** Den andra faktorn går alltid 2–10, så att ingen produkt bara är "n × 1". */
const OTHER_FACTORS = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

/** Litet seedat slumptal så att samma frö alltid ger samma spelplan. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Alla olika produkter som de valda tabellerna ger, i storleksordning. */
export function productsForTables(tables: readonly number[]): number[] {
  const set = new Set<number>();
  for (const a of tables) for (const b of OTHER_FACTORS) set.add(a * b);
  return [...set].sort((x, y) => x - y);
}

/** Multiplikationer ur de valda tabellerna som ger produkten. */
export function factorPairs(product: number, tables: readonly number[]): [number, number][] {
  const pairs: [number, number][] = [];
  for (const a of [...tables].sort((x, y) => x - y)) {
    for (const b of OTHER_FACTORS) {
      if (a * b !== product) continue;
      if (pairs.some(([p, q]) => p === b && q === a)) continue;
      pairs.push([a, b]);
    }
  }
  return pairs;
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}

/**
 * Slumpar en spelplan med size × size produkter. Produkterna fördelas jämnt:
 * ingen produkt förekommer mer än en gång oftare än någon annan.
 */
export function makeProductBoard(
  size: number,
  tables: readonly number[],
  random: () => number,
): number[] {
  const products = productsForTables(tables);
  if (products.length === 0) return [];
  const cells: number[] = [];
  while (cells.length < size * size) {
    cells.push(...shuffle(products, random).slice(0, size * size - cells.length));
  }
  return shuffle(cells, random);
}

/** "2–10" för en obruten följd, annars "2, 5 och 10". */
export function describeTables(tables: readonly number[]): string {
  const t = [...tables].sort((a, b) => a - b);
  const first = t[0];
  const last = t[t.length - 1];
  if (first === undefined || last === undefined) return "";
  if (t.length === 1) return String(first);
  if (t.length > 2 && last - first === t.length - 1) return `${first}–${last}`;
  return `${t.slice(0, -1).join(", ")} och ${last}`;
}
