import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MultiplicationChainLive } from "@/components/MultiplicationChainLive";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";

export const Route = createFileRoute("/multiplikationsspel")({
  head: () => ({
    meta: [
      { title: "Multiplikationsspel – Faktor- och multipelkedjan – Räknebladet" },
      { name: "description", content: "Spela Faktor- och multipelkedjan på smartboard eller skriv ut hundrarutor med regler för fyra spelomgångar." },
      { property: "og:title", content: "Faktor- och multipelkedjan – Räknebladet" },
      { property: "og:description", content: "Träna faktorer, multiplar och delbarhet med en hundraruta – på tavlan eller på papper." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MultiplicationGamePage,
});

function MultiplicationGamePage() {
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
      <header className="no-print border-b bg-card px-6 py-4"><h1 className="mx-auto max-w-7xl font-display text-2xl font-semibold">Mattespel</h1></header>
      <div className="no-print mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Button asChild variant="outline"><Link to="/mattespel">← Tillbaka till spelval</Link></Button>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-lg border bg-card p-5 lg:sticky lg:top-6 lg:w-80">
          <div>
            <h2 className="font-display text-xl font-semibold">Multiplikationsspel</h2>
            <p className="text-sm font-medium text-muted-foreground">Faktor- och multipelkedjan</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" size="sm" variant={view === "live" ? "default" : "outline"} aria-pressed={view === "live"} onClick={() => setView("live")}>1. På tavlan</Button>
            <Button type="button" size="sm" variant={view === "sheet" ? "default" : "outline"} aria-pressed={view === "sheet"} onClick={() => setView("sheet")}>2. Elevblad</Button>
          </div>
          <p className="text-sm text-muted-foreground">Stryk turvis en ledig faktor eller multipel till det senaste talet. Den som inte kan göra ett drag förlorar.</p>
          {view === "live" && <p className="text-sm text-muted-foreground">Spelarna markerar sina tal med X och O. Spelet kontrollerar dragen och avgör när någon inte kan fortsätta.</p>}
          {view === "sheet" && <>
            <p className="text-sm text-muted-foreground">Fyra spelomgångar på samma blad. Eleverna stryker talen och skriver sin symbol, X eller O, i rutorna.</p>
            <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
            <div className="space-y-2">
              <Button variant="outline" className="h-auto w-full whitespace-normal" disabled={busy} onClick={exportPdf}><Download />{busy ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}</Button>
              <Button className="w-full" onClick={() => window.print()}><Printer />Skriv ut</Button>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </>}
        </aside>
        {view === "live" && <main className="min-w-0 flex-1"><MultiplicationChainLive /></main>}
        {view === "sheet" && <main {...mainProps} className="print-area flex min-w-0 flex-1 flex-col items-center gap-6 overflow-auto"><MultiplicationChainSheet /></main>}
      </div>
      {preview && <div role="dialog" aria-modal="true" aria-label="Förhandsgranskning av PDF" className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
        <div className="flex max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-lg bg-background p-4">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Förhandsgranskning av PDF</h2><Button variant="outline" onClick={() => setPreview(null)}>Stäng</Button></div>
          <PdfPagesPreview images={preview.images} />
          <Button onClick={() => saveBlob(preview.blob, "multiplikationsspel")}><Download />Ladda ner PDF</Button>
        </div>
      </div>}
    </div>
  );
}

function MultiplicationChainSheet() {
  return (
    <div className="a4-page flex h-[297mm] flex-col">
      <SheetHeader title="Faktor- och multipelkedjan" subtitle="Multiplikationsspel · 2 spelare" score="" />
      <section className="my-[3mm] rounded-[2mm] border border-sheet-ink px-[4mm] py-[2.5mm] text-[11.5px] leading-snug text-sheet-ink game-sheet-instructions">
        <h3 className="mb-1 text-[14px] font-bold">Så här spelar ni</h3>
        <ol className="list-decimal space-y-0.5 pl-5">
          <li>Bestäm vem som är X och vem som är O. Spelare X börjar med att stryka ett jämnt tal under 50.</li>
          <li>Turas om att stryka ett ledigt tal som är en faktor eller multipel till det senast strukna talet.</li>
          <li>Skriv din symbol i rutan. Efter 12 kan du till exempel välja 6 eller 36. Varje tal får bara användas en gång.</li>
          <li>Den som inte kan göra ett drag förlorar. Spela fyra omgångar och skriv vem som vann varje gång.</li>
        </ol>
      </section>
      <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-[3mm]">
        {[1, 2, 3, 4].map((round) => (
          <section key={round} data-chain-round={round} className="flex min-h-0 flex-col rounded-[2mm] border border-sheet-line p-[2.5mm] text-sheet-ink">
            <div className="mb-[2mm] flex items-end justify-between gap-2">
              <h3 className="shrink-0 text-[13px] font-bold">Omgång {round}</h3>
              <p className="text-[10px]">Vinnare: <span className="inline-block w-[20mm] border-b border-sheet-ink" /></p>
            </div>
            <div className="grid border-l border-t border-sheet-ink" style={{ gridTemplateColumns: "repeat(10, minmax(0, 1fr))" }} aria-label={`Hundraruta för omgång ${round}`}>
              {Array.from({ length: 100 }, (_, index) => index + 1).map((number) => (
                <div key={number} className="flex aspect-square items-center justify-center border-b border-r border-sheet-ink text-[9px]">{number}</div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
