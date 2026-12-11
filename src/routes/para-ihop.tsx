import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Download, Printer, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import {
  cardPages,
  decimalLabel,
  makeMatchCards,
  percentLabel,
  type MatchCard,
  type MatchValue,
} from "@/lib/para-ihop";

export const Route = createFileRoute("/para-ihop")({
  head: () => ({
    meta: [
      { title: "Para ihop – bråk, procent och decimaler | Räknebladet" },
      {
        name: "description",
        content:
          "Skriv ut matchningskort där varje värde visas som bråkform, decimalform, procentform och bild.",
      },
      { property: "og:title", content: "Para ihop – Räknebladet" },
      {
        property: "og:description",
        content: "Utskrivbara kort i fyra former med enkla spelregler på A4.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ParaIhop,
});

function FractionPicture({ value }: { value: MatchValue }) {
  const columns = value.d === 8 ? 4 : value.d === 10 ? 5 : value.d;
  return (
    <div
      role="img"
      aria-label={`${value.n} av ${value.d} lika stora delar är färglagda`}
      className="grid h-[25mm] w-[36mm] border-l border-t border-sheet-ink"
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${value.d / columns}, minmax(0, 1fr))`,
      }}
    >
      {Array.from({ length: value.d }, (_, i) => (
        <span
          key={i}
          className={`border-b border-r border-sheet-ink ${i < value.n ? "bg-sheet-grid" : "bg-sheet-paper"}`}
        />
      ))}
    </div>
  );
}

function CardFace({ card }: { card: MatchCard }) {
  if (card.category === "picture") return <FractionPicture value={card.value} />;
  if (card.category === "fraction")
    return (
      <span
        role="img"
        aria-label={`${card.value.n}/${card.value.d}`}
        className="inline-flex flex-col items-center text-[28px] font-semibold leading-none"
      >
        <span>{card.value.n}</span>
        <span className="my-[1.5mm] h-[1.5px] w-[10mm] bg-sheet-ink" />
        <span>{card.value.d}</span>
      </span>
    );
  return (
    <span className="text-[28px] font-semibold">
      {card.category === "decimal" ? decimalLabel(card.value) : percentLabel(card.value)}
    </span>
  );
}

function ParaIhop() {
  const [count, setCount] = useState(8);
  const [seed, setSeed] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();
  const pages = useMemo(() => cardPages(makeMatchCards(count, seed)), [count, seed]);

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
          <h2 className="font-display text-xl font-semibold">Para ihop</h2>
          <div>
            <label htmlFor="match-count" className="mb-2 block text-sm font-semibold">
              Antal olika värden
            </label>
            <select
              id="match-count"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className="rounded-md border border-input bg-background px-3 py-2"
            >
              {[4, 8, 12].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <p className="text-sm text-muted-foreground">
            {count * 4} kort · {pages.length} A4-sidor
          </p>
          <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
          <div className="space-y-2">
            <Button variant="outline" className="w-full" onClick={() => setSeed((s) => s + 1)}>
              <Shuffle />
              Slumpa nya värden
            </Button>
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
          {pages.map((cards, pageIndex) => (
            <div key={pageIndex} className="a4-page flex h-[297mm] flex-col">
              <SheetHeader
                title="Para ihop"
                subtitle="Decimalform · Bråkform · Procentform · Bild"
                score=""
              />
              {pageIndex === 0 && (
                <section className="my-[3mm] text-[11.5px] leading-snug text-sheet-ink game-sheet-instructions">
                  <h3 className="mb-1 text-[13px] font-bold">Så här spelar ni</h3>
                  <ol className="list-decimal space-y-0.5 pl-5">
                    <li>Klipp ut korten från alla sidor och lägg dem öppet på bordet.</li>
                    <li>
                      Turas om att hitta fyra kort som visar samma värde – ett kort från varje form.
                    </li>
                    <li>
                      Förklara varför korten hör ihop. Om alla håller med får du behålla gruppen;
                      annars lägg tillbaka korten.
                    </li>
                    <li>Flest grupper när korten är slut vinner.</li>
                  </ol>
                </section>
              )}
              <div
                aria-label={`Kortblad ${pageIndex + 1}`}
                className="grid min-h-0 flex-1 grid-cols-4 grid-rows-4 border-l border-t border-dashed border-sheet-line"
              >
                {cards.map((card) => (
                  <div
                    key={card.id}
                    data-card-id={card.id}
                    className="flex min-h-0 flex-col items-center justify-center gap-[3mm] border-b border-r border-dashed border-sheet-line text-sheet-ink"
                  >
                    <CardFace card={card} />
                  </div>
                ))}
                {Array.from({ length: 16 - cards.length }, (_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="border-b border-r border-dashed border-sheet-line"
                  />
                ))}
              </div>
              <p className="mt-[2mm] text-right text-[9px] text-sheet-muted">
                Para ihop · Sida {pageIndex + 1} av {pages.length}
              </p>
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
          <div className="flex max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-lg bg-background p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Förhandsgranskning av PDF</h2>
              <Button variant="outline" onClick={() => setPreview(null)}>
                Stäng
              </Button>
            </div>
            <PdfPagesPreview images={preview.images} />
            <Button onClick={() => saveBlob(preview.blob, "para-ihop")}>
              <Download />
              Ladda ner PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
