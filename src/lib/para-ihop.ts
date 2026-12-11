import { seededRandom } from "./produktjakten";

export const CARD_CATEGORIES = ["fraction", "decimal", "percent", "picture"] as const;
export type CardCategory = (typeof CARD_CATEGORIES)[number];
export const CATEGORY_NAMES: Record<CardCategory, string> = {
  fraction: "Bråk", decimal: "Decimal", percent: "Procent", picture: "Bild",
};
export const MATCH_VALUES = [
  { n: 1, d: 10 }, { n: 1, d: 5 }, { n: 1, d: 4 }, { n: 2, d: 5 },
  { n: 1, d: 2 }, { n: 3, d: 5 }, { n: 3, d: 4 }, { n: 1, d: 1 },
  { n: 1, d: 8 }, { n: 3, d: 8 }, { n: 5, d: 8 }, { n: 7, d: 8 },
] as const;
export type MatchValue = { n: number; d: number };
export type MatchCard = { value: MatchValue; category: CardCategory; id: string };

export function decimalLabel(value: MatchValue): string {
  return String(value.n / value.d).replace(".", ",");
}
export function percentLabel(value: MatchValue): string {
  return `${String((value.n * 100) / value.d).replace(".", ",")} %`;
}
export function makeMatchCards(count: number, categories: readonly CardCategory[], seed: number): MatchCard[] {
  const cards = MATCH_VALUES.slice(0, count).flatMap((value) =>
    CARD_CATEGORIES.filter((category) => categories.includes(category)).map((category) => ({
      value, category, id: `${value.n}/${value.d}-${category}`,
    })),
  );
  const random = seededRandom(seed);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = cards[i];
    const b = cards[j];
    if (!a || !b) continue;
    cards[i] = b;
    cards[j] = a;
  }
  return cards;
}

export function cardPages(cards: MatchCard[]): MatchCard[][] {
  return Array.from({ length: Math.ceil(cards.length / 16) }, (_, i) => cards.slice(i * 16, i * 16 + 16));
}