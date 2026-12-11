import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ZoomControls } from "@/components/ZoomControls";
import { SheetHeader } from "@/components/SheetHeader";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import {
  ALL_TABLES,
  BOARD_SIZES,
  describeTables,
  factorPairs,
  makeProductBoard,
  productsForTables,
  seededRandom,
} from "@/lib/produktjakten";

export const Route = createFileRoute("/produktjakten")({
  head: () => ({
    meta: [
      { title: "Produktjakten - 4-i-rad" },
      {
        name: "description",
        content:
          "Produktjakten - 4-i-rad: spela fyra i rad med produkter ur multiplikationstabellerna. Välj tabeller och rutnät och skriv ut spelplan med regler på A4.",
      },
      { property: "og:title", content: "Produktjakten - 4-i-rad" },
      {
        property: "og:description",
        content:
          "Skriv ut slumpade eller tomma spelplaner för multiplikationsspelet Produktjakten - 4-i-rad.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Produktjakten,
});

function Produktjakten() {
  const [size, setSize] = useState(6);
  const [boardCount, setBoardCount] = useState(1);
  const [tables, setTables] = useState<number[]>([2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const [blank, setBlank] = useState(false);
  const [seed, setSeed] = useState(1);
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();

  const newSeed = () => setSeed(1 + Math.floor(Math.random() * 1_000_000_000));
  useEffect(newSeed, []);

  const boards = useMemo(() => {
    const random = seededRandom(seed);
    return Array.from({ length: boardCount }, () => makeProductBoard(size, tables, random));
  }, [size, tables, seed, boardCount]);
  const board = boards[0] ?? [];
  const toggleTable = (t: number) =>
    setTables((cur) => {
      const next = cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t];
      return next.length === 0 ? cur : ALL_TABLES.filter((x) => next.includes(x));
    });

  const tablesText = describeTables(tables);
  const tableWord = tables.length === 1 ? `tabell ${tablesText}` : `tabellerna ${tablesText}`;
  const boardLabel = boardCount === 1 ? "spelplan" : "spelplaner";
  const products = productsForTables(tables);
  // Exempel: den produkt på planen som kan bildas på flest sätt.
  const exampleProduct = (blank ? products : board).reduce(
    (best, p) => (factorPairs(p, tables).length > factorPairs(best, tables).length ? p : best),
    (blank ? products : board)[0] ?? 0,
  );
  const exampleText = factorPairs(exampleProduct, tables)
    .slice(0, 2)
    .map(([a, b]) => `${a}\u00a0×\u00a0${b}`)
    .join(" eller ");
  const rules = [
    ...(blank
      ? [
          `Fyll först i varje ruta med en produkt ur ${tableWord}. Samma produkt får stå i flera rutor.`,
        ]
      : []),
    "Spela två och två. Välj varsin färg eller varsitt tecken, till exempel X och O.",
    `Välj en ruta och säg en multiplikation ur ${tableWord} som ger produkten i rutan, till exempel ${exampleProduct} = ${exampleText}.`,
    "Rätt? Markera rutan som din. Fel? Då går turen över utan att du får någon ruta.",
    "Turas om. Först med fyra rutor i rad – vågrätt, lodrätt eller diagonalt – vinner.",
  ];

  const actionClass =
    "w-full rounded-lg border border-input px-4 py-2 text-sm font-medium hover:bg-accent";
  const choiceClass = (on: boolean) =>
    `rounded-md border font-semibold ${on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-accent"}`;
  async function exportPdf() {
    setBusy(true);
    setError("");
    try {
      setPreview(await buildSheetsPdf("portrait"));
    } catch {
      setError("PDF kunde inte skapas. Försök igen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b bg-card px-6 py-4">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-display text-2xl font-semibold">Mattespel</h1>
        </div>
      </header>
      <div className="no-print mx-auto max-w-7xl px-6 pt-6">
        <Link
          to="/mattespel"
          className="inline-flex items-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-accent"
        >
          ← Tillbaka till spelval
        </Link>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-xl border bg-card p-5 lg:sticky lg:top-6 lg:w-80">
          <h2 className="font-display text-xl font-semibold">Produktjakten - 4-i-rad</h2>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Spelplan</legend>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={!blank}
                onClick={() => setBlank(false)}
                className={`px-3 py-2 text-sm ${choiceClass(!blank)}`}
              >
                Slumpade produkter
              </button>
              <button
                type="button"
                aria-pressed={blank}
                onClick={() => setBlank(true)}
                className={`px-3 py-2 text-sm ${choiceClass(blank)}`}
              >
                Tom (egna produkter)
              </button>
            </div>
          </fieldset>
          <label className="block text-sm font-medium">
            Rutnätets storlek
            <select
              className="mt-2 block w-auto rounded-md border bg-background p-2"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
            >
              {BOARD_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n} × {n}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Antal spelplaner
            <select
              className="mt-2 block w-auto rounded-md border bg-background p-2"
              value={boardCount}
              onChange={(e) => setBoardCount(Number(e.target.value))}
            >
              {[1, 4, 8].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Tabeller</legend>
            <div className="flex flex-wrap gap-2">
              {ALL_TABLES.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tables.includes(t)}
                  aria-label={`Tabell ${t}`}
                  onClick={() => toggleTable(t)}
                  className={`h-10 w-10 text-base ${choiceClass(tables.includes(t))}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </fieldset>
          <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
          {!blank && (
            <button className={actionClass} onClick={newSeed}>
              {boardCount === 1 ? "Ny slumpad spelplan" : "Nya slumpade spelplaner"}
            </button>
          )}
          <button className={actionClass} disabled={busy} onClick={exportPdf}>
            {busy ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}
          </button>
          <button
            className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            onClick={() => window.print()}
          >
            Skriv ut
          </button>
          {error && <p role="alert">{error}</p>}
        </aside>
        <main
          {...mainProps}
          className="print-area flex min-w-0 flex-1 flex-col items-center gap-6 overflow-auto"
        >
          {boards.map((pageBoard, pageIndex) => (
            <div key={pageIndex} className="a4-page flex flex-col" style={{ height: "297mm" }}>
              <SheetHeader
                title="Produktjakten - 4-i-rad"
                subtitle={`Mattespel · fyra i rad · ${tableWord}`}
                score=""
              />
              <section className="mt-[5mm] rounded-md border border-sheet-ink px-[5mm] py-[3mm] text-[12.5px] leading-snug text-sheet-ink game-sheet-instructions">
                <h3 className="mb-1 text-[14px] font-bold">Så här spelar ni</h3>
                <ol className="list-decimal space-y-0.5 pl-5">
                  {rules.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ol>
              </section>
              <div
                className="mt-[5mm] flex min-h-0 flex-1 items-start justify-center"
                style={{ containerType: "size" }}
              >
                <div
                  data-testid="product-board"
                  className="grid border-2 border-sheet-ink text-sheet-ink"
                  style={{
                    width: "min(100cqw, 100cqh)",
                    height: "min(100cqw, 100cqh)",
                    gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
                    fontSize: `calc(min(100cqw, 100cqh) / ${size} * 0.42)`,
                  }}
                >
                  {Array.from({ length: size * size }, (_, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-center border border-sheet-ink font-bold leading-none"
                    >
                      {blank ? "" : pageBoard[i]}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </main>
      </div>
      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Förhandsgranskning av PDF"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
        >
          <div className="flex max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-xl bg-background p-4">
            <div className="flex justify-between">
              <h2>Förhandsgranskning av PDF</h2>
              <button onClick={() => setPreview(null)}>Stäng</button>
            </div>
            <PdfPagesPreview images={preview.images} />
            <button
              className={actionClass}
              onClick={() =>
                saveBlob(
                  preview.blob,
                  `produktjakten-4-i-rad-${boardCount}-${boardLabel}-${size}x${size}${blank ? "-tom" : ""}`,
                )
              }
            >
              Ladda ner PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
