import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";

export const Route = createFileRoute("/stang-ladan")({
  head: () => ({
    meta: [
      { title: "Stäng lådan – Räknebladet" },
      {
        name: "description",
        content:
          "Skriv ut tärningsspelet Stäng lådan med kläpparna 1–12, korta spelregler och ett räknat exempel på A4.",
      },
      { property: "og:title", content: "Stäng lådan – Räknebladet" },
      {
        property: "og:description",
        content: "En utskrivbar spelplan för två spelare som tränar talkombinationer med två tärningar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StangLadan,
});

function StangLadan() {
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
            <h2 className="font-display text-xl font-semibold">Stäng lådan!</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Talkombinationer 1–12 för två spelare.
            </p>
          </div>
          <div className="rounded-lg border bg-background p-3 text-sm">
            <h3 className="font-semibold">Material</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
              <li>En gemensam spelplan</li>
              <li>Två sexsidiga tärningar</li>
              <li>Markörer eller penna</li>
            </ul>
          </div>
          <p className="text-sm text-muted-foreground">
            Spelplanen har streckade linjer för er som vill klippa och vika kläpparna. Det går
            lika bra att bara lägga markörer på talen.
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
              title="Stäng lådan!"
              subtitle="Mattespel · talkombinationer 1–12 · två sexsidiga tärningar"
              score=""
            />

            <section className="mt-[4mm] rounded-md border border-sheet-ink px-[5mm] py-[3mm] text-[12.5px] leading-snug text-sheet-ink">
              <h3 className="mb-1 text-[14px] font-bold">Så här spelar ni</h3>
              <ol className="list-decimal space-y-1 pl-5">
                <li>Spela två och två med en gemensam spelplan. Den förste spelaren slår båda tärningarna.</li>
                <li>
                  Stäng kläppar på <strong>ett</strong> av dessa sätt:
                  <ul className="mt-1 space-y-0.5 pl-1">
                    <li><strong>A:</strong> de två tal som tärningarna visar.</li>
                    <li><strong>B:</strong> summan av tärningarnas tal.</li>
                    <li><strong>C:</strong> två eller flera andra tal som tillsammans ger samma summa.</li>
                  </ul>
                </li>
                <li>Använd bara kläppar som fortfarande är öppna. Därefter är det nästa spelares tur.</li>
                <li>Den som inte kan stänga någon kläpp förlorar omgången. Vinnaren börjar nästa omgång.</li>
              </ol>
            </section>

            <section className="mt-[3mm] rounded-md border border-sheet-ink px-[5mm] py-[2.5mm] text-[12.5px] leading-snug text-sheet-ink">
              <h3 className="mb-1 text-[14px] font-bold">Exempel: tärningarna visar 3 och 4</h3>
              <p>
                Välj <strong>ett</strong> alternativ: markera <strong>3 och 4</strong>, eller{" "}
                <strong>7</strong>, eller <strong>1 och 6</strong>, eller <strong>2 och 5</strong>,
                eller <strong>1, 2 och 4</strong>.
              </p>
            </section>

            <section className="mt-[5mm] flex min-h-0 flex-1 flex-col text-sheet-ink">
              <div className="mb-[2mm] flex items-end justify-between gap-4">
                <h3 className="text-[15px] font-bold">Gemensam spelplan</h3>
                <p className="text-[11px]">Lägg en markör på varje stängd kläpp.</p>
              </div>
              <div className="flex min-h-0 flex-1 flex-col border-2 border-sheet-ink">
                <div
                  data-testid="box-flaps"
                  className="grid h-[35mm] shrink-0 border-b border-dashed border-sheet-ink"
                  style={{ gridTemplateColumns: "repeat(12, minmax(0, 1fr))" }}
                >
                  {Array.from({ length: 12 }, (_, index) => (
                    <div
                      key={index + 1}
                      className={`flex items-center justify-center text-[38px] font-bold leading-none ${
                        index < 11 ? "border-r border-dashed border-sheet-ink" : ""
                      }`}
                    >
                      {index + 1}
                    </div>
                  ))}
                </div>
                <div className="min-h-[55mm] flex-1" aria-label="Lådans botten" />
              </div>
              <p className="mt-[2mm] text-center text-[11px]">
                Klipp längs de streckade linjerna om ni vill vika kläpparna – eller spela med markörer.
              </p>
            </section>
            <p className="mt-[3mm] text-right text-[9px] text-sheet-ink">Spelidé: NCM, Strävorna</p>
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
            <button className={actionClass} onClick={() => saveBlob(preview.blob, "stang-ladan")}>
              Ladda ner PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
