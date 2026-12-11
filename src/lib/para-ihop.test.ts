import { describe, expect, it } from "vitest";
import {
  CARD_CATEGORIES,
  MATCH_VALUES,
  cardPages,
  decimalLabel,
  makeMatchCards,
  percentLabel,
  type MatchCard,
} from "./para-ihop";

describe("Para ihop", () => {
  it("ger fyra kort per värde inklusive bildkort", () => {
    const cards = makeMatchCards(8, 1);
    expect(cards).toHaveLength(32);
    const values = [
      ...new Map(cards.map((card) => [`${card.value.n}/${card.value.d}`, card.value])).values(),
    ];
    expect(values).toHaveLength(8);
    for (const value of values) {
      expect(
        cards
          .filter((c) => c.value.n === value.n && c.value.d === value.d)
          .map((c) => c.category)
          .sort(),
      ).toEqual([...CARD_CATEGORIES].sort());
    }
  });
  it("kopplar 3/4 till 0,75 och 75 %", () => {
    expect(decimalLabel({ n: 3, d: 4 })).toBe("0,75");
    expect(percentLabel({ n: 3, d: 4 })).toBe("75 %");
  });
  it("bevarar exakta värden även för åttondelar", () => {
    expect(decimalLabel({ n: 3, d: 8 })).toBe("0,375");
    expect(percentLabel({ n: 3, d: 8 })).toBe("37,5 %");
    for (const value of MATCH_VALUES) {
      expect(Number(decimalLabel(value).replace(",", "."))).toBe(value.n / value.d);
      expect(Number(percentLabel(value).replace(" %", "").replace(",", ".")) / 100).toBe(
        value.n / value.d,
      );
    }
  });
  it("håller de fyra korten för varje värde bredvid varandra", () => {
    const cards = makeMatchCards(8, 1);
    for (let i = 0; i < cards.length; i += CARD_CATEGORIES.length) {
      const group = cards.slice(i, i + CARD_CATEGORIES.length);
      expect(new Set(group.map((card) => `${card.value.n}/${card.value.d}`)).size).toBe(1);
      expect(group.map((card) => card.category)).toEqual([...CARD_CATEGORIES]);
    }
  });
  it("sorterar värdegrupperna fallande", () => {
    const cards = makeMatchCards(12, 1);
    const values = cards.filter((_, index) => index % 4 === 0).map((card) => card.value);
    expect(values.map((value) => value.n / value.d)).toEqual(
      [...values].map((value) => value.n / value.d).sort((a, b) => b - a),
    );
  });
  it("delar korten i högst sexton per A4 utan att tappa något", () => {
    const cards = makeMatchCards(12, 1);
    const pages = cardPages(cards);
    expect(pages.map((p) => p.length)).toEqual([16, 16, 16]);
    expect(pages.flat()).toEqual(cards);
    expect(new Set(cards.map((c) => c.id)).size).toBe(48);
  });
  it("slumpar fram en ny värdeuppsättning med ett nytt frö", () => {
    const a = makeMatchCards(8, 1);
    const b = makeMatchCards(8, 2);
    const valueIds = (cards: MatchCard[]) =>
      [...new Set(cards.map((card) => `${card.value.n}/${card.value.d}`))].sort();
    expect(valueIds(a)).not.toEqual(valueIds(b));
  });
});
