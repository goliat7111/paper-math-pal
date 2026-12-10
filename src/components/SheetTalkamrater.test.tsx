import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SheetTalkamrater } from "./SheetTalkamrater";

describe("SheetTalkamrater", () => {
  it("uses one header across both columns for a split sum", () => {
    const markup = renderToStaticMarkup(
      <SheetTalkamrater range="custom" sums={[17]} colors={false} showPairs />,
    );
    const table = markup.match(/<table\b[\s\S]*?<\/table>/)?.[0] ?? "";

    expect(table).toContain('<colgroup span="2"></colgroup>');
    expect(table).toContain('<th scope="colgroup" colSpan="2">17</th>');
    expect(table.match(/<th\b/g)).toHaveLength(1);
    for (const pair of ["17+0", "16+1", "15+2", "14+3", "13+4", "12+5", "11+6", "10+7", "9+8"]) {
      expect(table).toContain(`>${pair}</td>`);
    }
  });

  it("keeps single and split sums in separate headers", () => {
    const markup = renderToStaticMarkup(
      <SheetTalkamrater range="custom" sums={[10, 16, 17]} colors={false} showPairs={false} />,
    );
    const table = markup.match(/<table\b[\s\S]*?<\/table>/)?.[0] ?? "";

    expect(table).toContain('<th scope="col" colSpan="1">10</th>');
    expect(table).toContain('<th scope="colgroup" colSpan="2">16</th>');
    expect(table).toContain('<th scope="colgroup" colSpan="2">17</th>');
    expect(table.match(/<th\b/g)).toHaveLength(3);
    expect(table).not.toContain("17+0");
  });

  it.each([4, 6, 8] as const)("renders %i custom tables on one page", (count) => {
    const markup = renderToStaticMarkup(
      <SheetTalkamrater range="custom" sums={[20]} colors={false} showPairs customCount={count} />,
    );

    expect(markup.match(/class="a4-page\b/g)).toHaveLength(1);
    expect(markup.match(/aria-label="Valda talkamrater"/g)).toHaveLength(count);
    expect(markup).toContain(`talkamrat-grid-${count}`);
    expect(markup.match(/>10\+10<\/td>/g)).toHaveLength(count);
    expect(markup.includes("landscape talkamrat-page--landscape")).toBe(count > 4);
    expect(markup).not.toContain("Namn:");
    expect(markup).not.toContain("Datum:");
    expect(markup).not.toContain("Poäng:");
  });

  it.each([1, 2, 4] as const)("renders %i tables in the selected orientation", (count) => {
    const markup = renderToStaticMarkup(
      <SheetTalkamrater range="20" count={count} landscape={count !== 2} colors showPairs />,
    );

    expect(markup.includes("landscape talkamrat-page--landscape")).toBe(count !== 2);
    expect(markup.match(/aria-label="Talkamrater upp till 20"/g)).toHaveLength(count);
    expect(markup.includes("talkamrat-grid-4--20")).toBe(count === 4);
  });

  it("does not enlarge the four-table layout for upp till 10", () => {
    const markup = renderToStaticMarkup(<SheetTalkamrater range="10" count={4} colors showPairs />);

    expect(markup).not.toContain("talkamrat-grid-4--20");
  });

  it.each([false, true])("marks both orientations for range-specific styling", (landscape) => {
    const markup = renderToStaticMarkup(
      <SheetTalkamrater range="both" landscape={landscape} colors showPairs />,
    );

    expect(markup).toContain("talkamrat-both");
    expect(markup.includes("talkamrat-halves")).toBe(landscape);
  });

  it.each([false, true])(
    "marks the colored landscape layout only when colors are enabled: %s",
    (colors) => {
      const markup = renderToStaticMarkup(
        <SheetTalkamrater range="both" landscape colors={colors} showPairs />,
      );

      expect(markup.includes("talkamrat-halves--color")).toBe(colors);
    },
  );
});
