import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SheetHundredGrid } from "./SheetHundredGrid";
import { SheetSumGrid } from "./SheetSumGrid";
import { SheetTalkamrater } from "./SheetTalkamrater";

describe("klippbara mallar", () => {
  it.each([
    ["100-rutan", <SheetHundredGrid count={4} showProducts />, 4],
    ["Lilla plus", <SheetSumGrid range={10} count={4} showSums />, 4],
    ["Stora plus", <SheetSumGrid range={20} count={4} showSums />, 4],
    ["Talkamrater", <SheetTalkamrater range="10" count={4} colors showPairs />, 4],
  ])("%s visar tabeller utan sidhuvud för en elev", (_name, sheet, count) => {
    const markup = renderToStaticMarkup(sheet);

    expect(markup.match(/<table\b/g)).toHaveLength(count);
    expect(markup).not.toContain("Namn:");
    expect(markup).not.toContain("Datum:");
    expect(markup).not.toContain("Poäng:");
  });

  it("utelämnar sidhuvudet även för liggande talkamrater", () => {
    const markup = renderToStaticMarkup(
      <SheetTalkamrater range="both" landscape colors showPairs />,
    );

    expect(markup.match(/<table\b/g)).toHaveLength(4);
    expect(markup).not.toContain("Namn:");
    expect(markup).not.toContain("Datum:");
    expect(markup).not.toContain("Poäng:");
  });
});
