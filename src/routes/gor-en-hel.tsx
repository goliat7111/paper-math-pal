import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import {
  BOARD_FRACTIONS,
  DIE_FRACTIONS,
  boardConnections,
  boardPosition,
  type Fraction,
} from "@/lib/gor-en-hel";

export const Route = createFileRoute("/gor-en-hel")({
  head: () => ({
    meta: [
      { title: "Gör en hel – Räknebladet" },
      {
        name: "description",
        content:
          "Skriv ut bråkspelet Gör en hel med spelplan, korta regler och särskild tärning. Träna att förenkla och addera bråk till en hel.",
      },
      { property: "og:title", content: "Gör en hel – Räknebladet" },
      {
        property: "og:description",
        content:
          "En utskrivbar bråkbana från start till mål med regler och tärningens sex sidor på A4.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: GorEnHel,
});

function FractionVisual({ fraction, className = "" }: { fraction: Fraction; className?: string }) {
  return (
    <span
      role="img"
      aria-label={`${fraction.n}/${fraction.d}`}
      className={`inline-flex flex-col items-center font-semibold leading-none ${className}`}
    >
      <span aria-hidden="true">{fraction.n}</span>
      <span aria-hidden="true" className="my-[0.09em] h-[1.5px] w-[1.25em] bg-current" />
      <span aria-hidden="true">{fraction.d}</span>
    </span>
  );
}

const toneClasses = [
  "border-chart-1 bg-chart-1/15",
  "border-chart-2 bg-chart-2/15",
  "border-chart-3 bg-chart-3/15",
  "border-chart-4 bg-chart-4/15",
] as const;

const BOARD_CONNECTIONS = boardConnections();

function boardArrowPath({ from, to, turns }: (typeof BOARD_CONNECTIONS)[number]) {
  const fromX = (from.column - 0.5) * 100;
  const fromY = (from.row - 0.5) * 100;
  const toX = (to.column - 0.5) * 100;
  const toY = (to.row - 0.5) * 100;

  if (!turns) {
    const direction = Math.sign(toX - fromX);
    return `M ${fromX + direction * 42} ${fromY} L ${toX - direction * 42} ${toY}`;
  }

  const outward = from.column === 6 ? 1 : -1;
  const radius = 42;
  const startX = fromX + outward * radius;
  const endX = toX + outward * radius;
  const outerX = startX + outward * 32;
  return `M ${startX} ${fromY} C ${outerX} ${fromY}, ${outerX} ${toY}, ${endX} ${toY}`;
}

function GorEnHel() {
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();

  const actionClass =
    "w-full rounded-lg border border-input px-4 py-2 text-sm font-medium hover:bg-accent";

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
          <div>
            <h2 className="font-display text-xl font-semibold">Gör en hel!</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Förenkla bråk och hitta det som saknas för att bilda en hel.
            </p>
          </div>
          <div className="rounded-lg border bg-background p-3 text-sm">
            <h3 className="font-semibold">Material</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
              <li>En spelplan och var sin spelpjäs</li>
              <li>En sexsidig tärning</li>
              <li>Märk tärningen med sidorna som visas på bladet</li>
            </ul>
          </div>
          <p className="text-sm text-muted-foreground">
            Följ banan som en orm: första raden går åt höger, nästa åt vänster. Bråken har vågräta
            bråkstreck som i originalunderlaget.
          </p>
          <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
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
          <div className="a4-page flex flex-col" style={{ height: "297mm" }}>
            <SheetHeader
              title="Gör en hel!"
              subtitle="Mattespel · bråk som tillsammans blir en hel"
              score=""
            />

            <section className="mt-[3mm] rounded-md border border-sheet-ink px-[4mm] py-[2.5mm] text-[11.5px] leading-snug text-sheet-ink game-sheet-instructions">
              <h3 className="mb-1 text-[13px] font-bold">Så här spelar ni</h3>
              <ol className="list-decimal space-y-0.5 pl-5">
                <li>Ställ pjäserna på START. Bestäm turordning och turas om att slå.</li>
                <li>
                  Vid ett bråk: flytta till den första ruta framåt vars bråk tillsammans med
                  tärningens bråk bildar <strong>en hel</strong>. Exempel: 2/3 + 1/3 = 1.
                </li>
                <li>Ett bråk får förkortas: 2/6 är lika mycket som 1/3.</li>
                <li>
                  <strong>Slå igen:</strong> slå en gång till. <strong>Stå över ett slag:</strong>{" "}
                  turen går vidare.
                </li>
                <li>
                  Först till MÅL vinner. Det måste gå jämnt ut: sista steget kräver 2/3 till 3/9.
                </li>
              </ol>
            </section>

            <section className="mt-[2.5mm] text-sheet-ink" aria-label="Tärningens sex sidor">
              <h3 className="game-sheet-instructions mb-[1.5mm] text-[12px] font-bold">
                Den särskilda tärningens sex sidor
              </h3>
              <div className="grid grid-cols-6 gap-[2mm] text-center">
                {DIE_FRACTIONS.map((fraction) => (
                  <div
                    key={`${fraction.n}/${fraction.d}`}
                    className="flex h-[15mm] items-center justify-center rounded-md border border-sheet-line bg-sheet-paper"
                  >
                    <FractionVisual fraction={fraction} className="text-[18px]" />
                  </div>
                ))}
                <div className="game-sheet-instructions flex h-[15mm] items-center justify-center rounded-md border border-sheet-line px-1 text-[11px] font-semibold">
                  Slå igen
                </div>
                <div className="game-sheet-instructions flex h-[15mm] items-center justify-center rounded-md border border-sheet-line px-1 text-[11px] font-semibold">
                  Stå över ett slag
                </div>
              </div>
            </section>

            <section className="mt-[3mm] flex min-h-0 flex-1 flex-col text-sheet-ink">
              <div className="mb-[1.5mm] flex items-center justify-between">
                <h3 className="text-[13px] font-bold">Spelplan</h3>
                <p className="game-sheet-instructions text-[10px]">
                  Följ banan som en orm från START till MÅL.
                </p>
              </div>
              <div
                data-testid="fraction-board"
                className="relative grid min-h-0 flex-1 gap-[1mm]"
                style={{
                  gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
                  gridTemplateRows: "repeat(6, minmax(0, 1fr))",
                }}
              >
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible text-sheet-ink"
                  viewBox="0 0 600 600"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <marker
                      id="fraction-board-arrow"
                      markerWidth="8"
                      markerHeight="8"
                      refX="8"
                      refY="4"
                      orient="auto"
                      markerUnits="userSpaceOnUse"
                    >
                      <path d="M 0 0 L 8 4 L 0 8 Z" fill="currentColor" />
                    </marker>
                  </defs>
                  {BOARD_CONNECTIONS.map((connection, index) => (
                    <path
                      key={index}
                      d={boardArrowPath(connection)}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      markerEnd="url(#fraction-board-arrow)"
                    />
                  ))}
                </svg>
                <div
                  className="relative z-10 flex items-center justify-center"
                  style={{ gridColumn: 1, gridRow: 1, containerType: "size" }}
                >
                  <div
                    className="flex items-center justify-center rounded-full border-2 border-sheet-ink bg-sheet-paper font-bold"
                    style={{
                      width: "min(88cqw, 88cqh)",
                      height: "min(88cqw, 88cqh)",
                      containerType: "inline-size",
                      fontSize: "22cqi",
                    }}
                  >
                    START
                  </div>
                </div>
                {BOARD_FRACTIONS.map((fraction, index) => {
                  const position = boardPosition(index + 1);
                  const isGoal = index === BOARD_FRACTIONS.length - 1;
                  const tone = toneClasses[index % toneClasses.length] ?? toneClasses[0];
                  return (
                    <div
                      key={index}
                      data-cell-index={index + 1}
                      className="relative z-10 flex items-center justify-center"
                      style={{
                        gridColumn: position.column,
                        gridRow: position.row,
                        containerType: "size",
                      }}
                    >
                      <div
                        className={`flex flex-col items-center justify-center rounded-full border-2 ${
                          isGoal ? "border-sheet-answer bg-sheet-paper" : tone
                        }`}
                        style={{
                          width: "min(88cqw, 88cqh)",
                          height: "min(88cqw, 88cqh)",
                          containerType: "inline-size",
                          fontSize: isGoal ? "25cqi" : "30cqi",
                        }}
                      >
                        <FractionVisual fraction={fraction} />
                        {isGoal && <span className="mt-[0.2em] text-[0.38em] font-bold">MÅL</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
            <p className="mt-[2mm] text-right text-[9px] text-sheet-ink">Spelidé: NCM, Strävorna</p>
          </div>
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
            <button className={actionClass} onClick={() => saveBlob(preview.blob, "gor-en-hel")}>
              Ladda ner PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
