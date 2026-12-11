import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FirstTo21Live } from "@/components/FirstTo21Live";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import { TWENTY_ONE_TARGET } from "@/lib/forst-till-21";

export const Route = createFileRoute("/forst-till-21")({
  head: () => ({
    meta: [
      { title: "Först till 21 – Räknebladet" },
      { name: "description", content: "Spela Först till 21 på smartboard eller skriv ut spelblad med regler och tre omgångar på A4." },
      { property: "og:title", content: "Först till 21 – Räknebladet" },
      { property: "og:description", content: "Ett taktiskt räknespel för två spelare – på tavlan eller som utskrivbart spelblad." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FirstTo21Page,
});

function FirstTo21Page() {
  const [view, setView] = useState<"live" | "sheet">("live");
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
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
        <Button asChild variant="outline"><Link to="/mattespel">← Tillbaka till spelval</Link></Button>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-lg border bg-card p-5 lg:sticky lg:top-6 lg:w-80">
          <h2 className="font-display text-xl font-semibold">Först till 21</h2>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" size="sm" variant={view === "live" ? "default" : "outline"} aria-pressed={view === "live"} onClick={() => setView("live")}>1. På tavlan</Button>
            <Button type="button" size="sm" variant={view === "sheet" ? "default" : "outline"} aria-pressed={view === "sheet"} onClick={() => setView("sheet")}>2. Elevblad</Button>
          </div>
          <p className="text-sm text-muted-foreground">Två spelare börjar på 0 och turas om att lägga till 1, 2 eller 3. Den som når exakt 21 vinner.</p>
          {view === "live" && <p className="text-sm text-muted-foreground">Tryck på +1, +2 eller +3 för spelaren som har turen. Tallinjen och spelets drag fylls i automatiskt.</p>}
          {view === "sheet" && <>
            <p className="text-sm text-muted-foreground">Spela tre omgångar i par. Markera varje ny summa med spelarens symbol på den gemensamma tallinjen.</p>
            <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
            <div className="space-y-2">
              <Button variant="outline" className="h-auto w-full whitespace-normal" disabled={busy} onClick={exportPdf}><Download />{busy ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}</Button>
              <Button className="w-full" onClick={() => window.print()}><Printer />Skriv ut</Button>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </>}
        </aside>
        {view === "live" && <main className="min-w-0 flex-1"><FirstTo21Live /></main>}
        {view === "sheet" && <main {...mainProps} className="print-area flex min-w-0 flex-1 flex-col items-center gap-6 overflow-auto">
          <TwentyOneSheet />
        </main>}
      </div>
      {preview && <div role="dialog" aria-modal="true" aria-label="Förhandsgranskning av PDF" className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
        <div className="flex max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-lg bg-background p-4">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Förhandsgranskning av PDF</h2><Button variant="outline" onClick={() => setPreview(null)}>Stäng</Button></div>
          <PdfPagesPreview images={preview.images} />
          <Button onClick={() => saveBlob(preview.blob, "forst-till-21")}><Download />Ladda ner PDF</Button>
        </div>
      </div>}
    </div>
  );
}

function TwentyOneSheet() {
  return (
    <div className="a4-page flex h-[297mm] flex-col">
      <SheetHeader title="Först till 21" subtitle="Mattespel · 2 spelare" score="" />
      <section className="my-[4mm] rounded-[2mm] border border-sheet-ink px-[4mm] py-[3mm] text-[12px] leading-snug text-sheet-ink game-sheet-instructions">
        <h3 className="mb-1 text-[14px] font-bold">Så här spelar ni</h3>
        <ol className="list-decimal space-y-0.5 pl-5">
          <li>Bestäm vem som är X och vem som är O. Spelare X börjar den första omgången.</li>
          <li>Börja på 0 och turas om att lägga till 1, 2 eller 3. Säg den nya summan högt.</li>
          <li>Skriv din symbol vid den nya summan på tallinjen. Summan får aldrig bli större än 21.</li>
          <li>Den som når exakt 21 vinner omgången. Spela tre omgångar – den som vinner flest vinner spelet.</li>
        </ol>
      </section>
      <div className="flex min-h-0 flex-1 flex-col gap-[4mm]">
        {[1, 2, 3].map((round) => (
          <section key={round} data-game-round={round} className="flex min-h-0 flex-1 flex-col justify-center rounded-[2mm] border border-sheet-line p-[4mm] text-sheet-ink">
            <div className="mb-[3mm] flex items-end justify-between gap-[4mm]">
              <h3 className="shrink-0 text-[16px] font-bold">Omgång {round}</h3>
              <p className="flex-1 text-[12px]">X: <span className="inline-block w-[35mm] border-b border-sheet-ink" /></p>
              <p className="flex-1 text-[12px]">O: <span className="inline-block w-[35mm] border-b border-sheet-ink" /></p>
            </div>
            <div className="grid border-l border-t border-sheet-ink" style={{ gridTemplateColumns: "repeat(22, minmax(0, 1fr))" }} aria-label={`Tallinje för omgång ${round}`}>
              {Array.from({ length: TWENTY_ONE_TARGET + 1 }, (_, number) => (
                <div key={number} className="flex h-[14mm] items-start justify-center border-b border-r border-sheet-ink pt-[1mm] text-[11px] font-bold">{number}</div>
              ))}
            </div>
            <p className="mt-[4mm] text-[13px]">Vinnare: <span className="inline-block w-[55mm] border-b border-sheet-ink" /></p>
          </section>
        ))}
      </div>
    </div>
  );
}
