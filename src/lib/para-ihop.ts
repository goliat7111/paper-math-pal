import { seededRandom } from "./produktjakten";

export const CARD_CATEGORIES = ["fraction", "decimal", "percent", "picture"] as const;
export type CardCategory = (typeof CARD_CATEGORIES)[number];
export const MATCH_VALUES = [
  { n: 1, d: 10 },
  { n: 1, d: 5 },
  { n: 1, d: 4 },
  { n: 2, d: 5 },
  { n: 1, d: 2 },
  { n: 3, d: 5 },
  { n: 3, d: 4 },
  { n: 1, d: 1 },
  { n: 1, d: 8 },
  { n: 3, d: 8 },
  { n: 5, d: 8 },
  { n: 7, d: 8 },
] as const;
export type MatchValue = { n: number; d: number };
export type MatchCard = { value: MatchValue; category: CardCategory; id: string };

export function decimalLabel(value: MatchValue): string {
  return String(value.n / value.d).replace(".", ",");
}
export function percentLabel(value: MatchValue): string {
  return `${String((value.n * 100) / value.d).replace(".", ",")} %`;
}
export function makeMatchCards(count: number, seed: number): MatchCard[] {
  const random = seededRandom(seed);
  const values = [...MATCH_VALUES];
  const valueCount = Math.min(Math.max(0, count), values.length);
  for (let i = 0; i < valueCount; i++) {
    const j = i + Math.floor(random() * (values.length - i));
    const a = values[i];
    const b = values[j];
    if (!a || !b) continue;
    values[i] = b;
    values[j] = a;
  }
  const selectedValues = values.slice(0, valueCount).sort((a, b) => b.n * a.d - a.n * b.d);
  const cards = selectedValues.flatMap((value) =>
    CARD_CATEGORIES.map((category) => ({
      value,
      category,
      id: `${value.n}/${value.d}-${category}`,
    })),
  );
  return cards;
}

export function cardPages(cards: MatchCard[]): MatchCard[][] {
  return Array.from({ length: Math.ceil(cards.length / 16) }, (_, i) =>
    cards.slice(i * 16, i * 16 + 16),
  );
}
