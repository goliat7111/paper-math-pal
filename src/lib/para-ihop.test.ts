import { describe, expect, it } from "vitest";
import { CARD_CATEGORIES, MATCH_VALUES, cardPages, decimalLabel, makeMatchCards, percentLabel } from "./para-ihop";

describe("Para ihop", () => {
  it("ger fyra kort per värde inklusive bildkort", () => {
    const cards = makeMatchCards(8, CARD_CATEGORIES, 1);
    expect(cards).toHaveLength(32);
    for (const value of MATCH_VALUES.slice(0, 8)) {
      expect(cards.filter((c) => c.value.n === value.n && c.value.d === value.d).map((c) => c.category).sort())
        .toEqual([...CARD_CATEGORIES].sort());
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
      expect(Number(percentLabel(value).replace(" %", "").replace(",", ".")) / 100).toBe(value.n / value.d);
    }
  });
  it("kan börja med enbart bråk och bild som par", () => {
    const cards = makeMatchCards(4, ["fraction", "picture"], 1);
    expect(cards).toHaveLength(8);
    expect(cards.every((c) => c.category === "fraction" || c.category === "picture")).toBe(true);
  });
  it("delar korten i högst sexton per A4 utan att tappa något", () => {
    const cards = makeMatchCards(12, CARD_CATEGORIES, 1);
    const pages = cardPages(cards);
    expect(pages.map((p) => p.length)).toEqual([16, 16, 16]);
    expect(pages.flat()).toEqual(cards);
    expect(new Set(cards.map((c) => c.id)).size).toBe(48);
  });
  it("ändrar ordning men inte innehåll med ett nytt frö", () => {
    const a = makeMatchCards(8, CARD_CATEGORIES, 1);
    const b = makeMatchCards(8, CARD_CATEGORIES, 2);
    expect(a).not.toEqual(b);
    expect(a.map((c) => c.id).sort()).toEqual(b.map((c) => c.id).sort());
  });
});