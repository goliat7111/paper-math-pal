import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SheetWordSearch } from "./SheetWordSearch";

const puzzle = {
  area: "Djur",
  size: 10 as const,
  language: "sv" as const,
  words: ["KATT"],
  grid: [["K", "A", "T", "T"]],
};

describe("SheetWordSearch", () => {
  it("shows the word list when selected", () => {
    const markup = renderToStaticMarkup(<SheetWordSearch puzzle={puzzle} showWords />);

    expect(markup).toContain('aria-label="Ord att hitta"');
    expect(markup).toContain("<li>KATT</li>");
    expect(markup).toContain('role="grid"');
  });

  it("omits the word list without changing the letter grid when hidden", () => {
    const shown = renderToStaticMarkup(<SheetWordSearch puzzle={puzzle} showWords />);
    const hidden = renderToStaticMarkup(<SheetWordSearch puzzle={puzzle} showWords={false} />);

    expect(hidden).not.toContain('aria-label="Ord att hitta"');
    expect(hidden).not.toContain("<li>KATT</li>");
    expect(hidden).toContain("word-search-content--no-list");
    expect(hidden.slice(hidden.indexOf('<div class="word-search-grid"'))).toBe(
      shown.slice(shown.indexOf('<div class="word-search-grid"')),
    );
  });
});
