import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import {
  COVER_GRID_SIZE,
  COVER_GRID_SIZES,
  COVER_ROUNDS,
  rectangleArea,
} from "@/lib/vem-tacker-mest";

export const Route = createFileRoute("/vem-tacker-mest")({
  head: () => ({
    meta: [
      { title: "Vem täcker mest? – Räknebladet" },
      {
        name: "description",
        content:
          "Skriv ut ett tärningsspel om area och multiplikation med valbart rutnät, tio kast och enkla regler på A4.",
      },
      { property: "og:title", content: "Vem täcker mest? – Räknebladet" },
      {
        property: "og:description",
        content: "Rita rektanglar utan överlapp och täck flest rutor efter tio kast.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: VemTackerMest,
});

function GameRules() {
  return (
    <section className="my-[3mm] text-[12px] leading-snug text-sheet-ink game-sheet-instructions">
      <h3 className="mb-1 text-[14px] font-bold">Så här spelar ni</h3>
      <ol className="list-decimal space-y-0.5 pl-5">
        <li>
          Alla har ett eget rutnät, på spelbladet eller ritat på papper. Turas om att slå två
          tärningar.
        </li>
        <li>
          Tärningarna bestämmer rektangelns sidor: 2 och 4 ger 2 × 4 = {rectangleArea(2, 4)} rutor.
        </li>
        <li>
          Rita och färglägg rektangeln där den får plats. Du får vrida den, men inte överlappa eller
          rita utanför rutnätet.
        </li>
        <li>
          Skriv multiplikationen och arean i protokollet eller på ert papper. Om rektangeln inte får
          plats blir det 0 rutor det kastet.
        </li>
        <li>
          Efter {COVER_ROUNDS.length} kast var: summera era täckta rutor. Flest täckta rutor vinner!
        </li>
      </ol>
    </section>
  );
}

function GameScoreTable({ twoPlayers = false }: { twoPlayers?: boolean }) {
  const roundsPerTable = Math.ceil(COVER_ROUNDS.length / 2);
  const tables = twoPlayers
    ? [COVER_ROUNDS, COVER_ROUNDS]
    : [COVER_ROUNDS.slice(0, roundsPerTable), COVER_ROUNDS.slice(roundsPerTable)];

  return (
    <section className="mt-[3mm] text-sheet-ink">
      {!twoPlayers && <h3 className="mb-[1mm] text-[12px] font-bold">Mitt protokoll</h3>}
      <div className="grid grid-cols-2 gap-x-[5mm]">
        {tables.map((rounds, i) => (
          <div key={i}>
            {twoPlayers && <h3 className="mb-[1mm] text-[12px] font-bold">Spelare {i + 1}</h3>}
            <table className="w-full table-fixed border-collapse text-[11px]">
              <thead>
                <tr className="h-[6mm]">
                  <th className="w-[12mm] border border-sheet-line">Kast</th>
                  <th className="border border-sheet-line">Multiplikation</th>
                  <th className="w-[24mm] border border-sheet-line">Täckta rutor</th>
                </tr>
              </thead>
              <tbody>
                {rounds.map((round) => (
                  <tr key={round} data-round={round} className="h-[7mm]">
                    <th className="border border-sheet-line">{round}</th>
                    <td className="border border-sheet-line text-center">___ × ___</td>
                    <td className="border border-sheet-line" />
                  </tr>
                ))}
              </tbody>
              {twoPlayers && (
                <tfoot>
                  <tr className="h-[7mm]">
                    <th scope="row" colSpan={2} className="border border-sheet-line text-center">
                      Summa täckta rutor
                    </th>
                    <td className="border border-sheet-line" />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        ))}
      </div>
      {!twoPlayers && (
        <p className="mt-[3mm] text-[14px] font-bold">
          Totalt antal täckta rutor: __________________
        </p>
      )}
    </section>
  );
}

function VemTackerMest() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const [gridSize, setGridSize] = useState(COVER_GRID_SIZE);
  const [rulesOnly, setRulesOnly] = useState(false);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();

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
        <h1 className="mx-auto max-w-7xl font-display text-2xl font-semibold">Mattespel</h1>
      </header>
      <div className="no-print mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Button asChild variant="outline">
          <Link to="/mattespel">← Tillbaka till spelval</Link>
        </Button>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-lg border bg-card p-5 lg:sticky lg:top-6 lg:w-80">
          <h2 className="font-display text-xl font-semibold">Vem täcker mest?</h2>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>Material: två vanliga tärningar och färgpennor.</p>
            <p>Skriv ut ett spelblad per elev, eller låt eleverna använda lösblad.</p>
          </div>
          <label className="flex items-start gap-2 rounded-md border p-3 text-sm">
            <input
              type="checkbox"
              checked={rulesOnly}
              onChange={(event) => setRulesOnly(event.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 accent-primary"
            />
            <span>Endast regler (eleverna använder lösblad)</span>
          </label>
          {!rulesOnly && (
            <div>
              <label htmlFor="cover-grid-size" className="mb-2 block text-sm font-semibold">
                Spelplanens storlek
              </label>
              <select
                id="cover-grid-size"
                value={gridSize}
                onChange={(event) => setGridSize(Number(event.target.value))}
                className="rounded-md border border-input bg-background px-3 py-2"
              >
                {COVER_GRID_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size} × {size} rutor
                  </option>
                ))}
              </select>
            </div>
          )}
          <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
          <div className="space-y-2">
            <Button
              variant="outline"
              className="h-auto w-full whitespace-normal"
              disabled={busy}
              onClick={exportPdf}
            >
              <Download />
              {busy ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}
            </Button>
            <Button className="w-full" onClick={() => window.print()}>
              <Printer />
              Skriv ut
            </Button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </aside>
        <main
          {...mainProps}
          className="print-area flex min-w-0 flex-1 flex-col items-center gap-6 overflow-auto"
        >
          {rulesOnly ? (
            <div className="a4-page flex h-[297mm] flex-col">
              <h1 className="mb-[5mm] border-b-2 border-sheet-ink pb-3 font-display text-[22px] font-semibold text-sheet-ink">
                Vem täcker mest? – regler
              </h1>
              <GameRules />
              <GameScoreTable twoPlayers />
            </div>
          ) : (
            <div className="a4-page flex h-[297mm] flex-col">
              <SheetHeader title="Vem täcker mest?" subtitle="Area · multiplikation" score="" />
              <GameRules />
              <div className="mb-[2mm] flex shrink-0 items-center justify-between text-[12px] text-sheet-ink">
                <h3 className="shrink-0 whitespace-nowrap font-bold">Mitt rutnät</h3>
                <span className="shrink-0 whitespace-nowrap">
                  {gridSize} × {gridSize} rutor
                </span>
              </div>
              <div
                aria-label={`Tomt rutnät med ${gridSize} gånger ${gridSize} rutor`}
                className="mx-auto grid h-[140mm] w-[140mm] shrink-0 border-l border-t border-sheet-ink"
                style={{
                  gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: gridSize ** 2 }, (_, i) => (
                  <span key={i} data-grid-cell className="border-b border-r border-sheet-line" />
                ))}
              </div>
              <GameScoreTable />
            </div>
          )}
        </main>
      </div>
      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Förhandsgranskning av PDF"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
        >
          <div className="flex max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-lg bg-background p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Förhandsgranskning av PDF</h2>
              <Button variant="outline" onClick={() => setPreview(null)}>
                Stäng
              </Button>
            </div>
            <PdfPagesPreview images={preview.images} />
            <Button onClick={() => saveBlob(preview.blob, "vem-tacker-mest")}>
              <Download />
              Ladda ner PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
