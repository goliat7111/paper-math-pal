import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import { excludedBy, QUESTION_IDEAS, QUESTION_ROWS, SECRET_MAX, SECRET_NUMBERS } from "@/lib/vilket-tal";

export const Route = createFileRoute("/vilket-tal")({
  head: () => ({ meta: [
    { title: "Vilket tal tänker jag på? – Räknebladet" },
    { name: "description", content: "Skriv ut gissningsspelet om delbarhet och logiskt resonemang: hemligt tal 1–100, ja- och nej-frågor, hundraruta och protokoll på A4." },
    { property: "og:title", content: "Vilket tal tänker jag på? – Räknebladet" },
    { property: "og:description", content: "Ställ ja- och nej-frågor och jämför vilka frågor som utesluter flest tal." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: VilketTal,
});

function VilketTal() {
  const by5 = (n: number) => n % 5 === 0;
  const exampleNo = excludedBy(SECRET_NUMBERS, by5, false).length;
  const exampleYes = excludedBy(SECRET_NUMBERS, by5, true).length;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();

  async function exportPdf() {
    setBusy(true);
    setError("");
    try { setPreview(await buildSheetsPdf("portrait")); }
    catch { setError("PDF kunde inte skapas. Försök igen."); }
    finally { setBusy(false); }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b bg-card px-6 py-4"><h1 className="mx-auto max-w-7xl font-display text-2xl font-semibold">Mattespel</h1></header>
      <div className="no-print mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Button asChild variant="outline"><Link to="/mattespel">← Tillbaka till spelval</Link></Button>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-lg border bg-card p-5 lg:sticky lg:top-6 lg:w-80">
          <h2 className="font-display text-xl font-semibold">Vilket tal tänker jag på?</h2>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>Material: penna och en liten lapp för det hemliga talet.</p>
            <p>Skriv ut ett blad per elev – den som frågar stryker tal och för protokoll.</p>
          </div>
          <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
          <div className="space-y-2">
            <Button variant="outline" className="h-auto w-full whitespace-normal" disabled={busy} onClick={exportPdf}><Download />{busy ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}</Button>
            <Button className="w-full" onClick={() => window.print()}><Printer />Skriv ut</Button>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </aside>
        <main {...mainProps} className="print-area flex min-w-0 flex-1 flex-col items-center gap-6 overflow-auto">
          <div className="a4-page flex h-[297mm] flex-col">
            <SheetHeader title="Vilket tal tänker jag på?" subtitle="Delbarhet · logiskt resonemang" score="" />
            <section className="my-[3mm] text-[12px] leading-snug text-sheet-ink game-sheet-instructions">
              <h3 className="mb-1 text-[14px] font-bold">Så här spelar ni</h3>
              <ol className="list-decimal space-y-0.5 pl-5">
                <li>Spela två och två. En av er väljer ett hemligt tal mellan 1 och {SECRET_MAX} och skriver det på en lapp.</li>
                <li>Den andra ställer frågor som bara kan besvaras med ja eller nej, till exempel ”Är talet delbart med 5?”.</li>
                <li>Stryk alla tal som inte kan vara det hemliga talet. Svaret nej på ”delbart med 5?” stryker {exampleNo} tal, svaret ja stryker {exampleYes}.</li>
                <li>Skriv frågan, svaret och hur många tal du strök i protokollet. Fortsätt tills bara ett tal är kvar.</li>
                <li>Byt roller. Jämför sedan: vilka frågor uteslöt flest tal? Vem behövde minst antal frågor?</li>
              </ol>
            </section>
            <div className="grid shrink-0 grid-cols-[120mm_minmax(0,1fr)] gap-[5mm] text-sheet-ink">
              <div>
                <h3 className="mb-[1mm] text-[12px] font-bold">Stryk talen som inte kan vara rätt</h3>
                <div aria-label="Talen 1 till 100" className="grid h-[100mm] w-[120mm] grid-cols-10 grid-rows-10 border-l border-t border-sheet-ink">
                  {SECRET_NUMBERS.map((n) => <span key={n} data-number className="flex items-center justify-center border-b border-r border-sheet-ink text-[15px]">{n}</span>)}
                </div>
              </div>
              <div className="text-[11.5px] leading-snug game-sheet-instructions">
                <h3 className="mb-[1mm] text-[12px] font-bold">Förslag på frågor</h3>
                <ul className="list-disc space-y-[1.5mm] pl-4">
                  {QUESTION_IDEAS.map((q) => <li key={q}>{q}</li>)}
                </ul>
                <p className="mt-[3mm] font-bold">Tips!</p>
                <p>En bra fråga stryker ungefär hälften av talen som är kvar – vad svaret än blir.</p>
              </div>
            </div>
            <section className="mt-[4mm] flex min-h-0 flex-1 flex-col text-sheet-ink">
              <h3 className="mb-[1mm] text-[12px] font-bold">Mitt protokoll</h3>
              <table className="w-full table-fixed border-collapse text-[11px]">
                <thead><tr className="h-[6mm]"><th className="w-[12mm] border border-sheet-ink">Nr</th><th className="border border-sheet-ink">Min fråga</th><th className="w-[24mm] border border-sheet-ink">Ja eller nej</th><th className="w-[30mm] border border-sheet-ink">Antal strukna tal</th><th className="w-[26mm] border border-sheet-ink">Tal kvar</th></tr></thead>
                <tbody>{QUESTION_ROWS.map((row) => <tr key={row} data-question-row className="h-[7mm]"><th className="border border-sheet-ink">{row}</th><td className="border border-sheet-ink" /><td className="border border-sheet-ink" /><td className="border border-sheet-ink" /><td className="border border-sheet-ink" /></tr>)}</tbody>
              </table>
              <p className="mt-[3mm] text-[13px] font-bold">Det hemliga talet: ________   Antal frågor: ________   Min bästa fråga strök ________ tal</p>
            </section>
          </div>
        </main>
      </div>
      {preview && <div role="dialog" aria-modal="true" aria-label="Förhandsgranskning av PDF" className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
        <div className="flex max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-lg bg-background p-4">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Förhandsgranskning av PDF</h2><Button variant="outline" onClick={() => setPreview(null)}>Stäng</Button></div>
          <PdfPagesPreview images={preview.images} />
          <Button onClick={() => saveBlob(preview.blob, "vilket-tal")}><Download />Ladda ner PDF</Button>
        </div>
      </div>}
    </div>
  );
}