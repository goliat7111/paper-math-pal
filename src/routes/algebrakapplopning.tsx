import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlgebraRaceLive } from "@/components/AlgebraRaceLive";
import { AlgebraRaceBoard } from "@/components/AlgebraRaceBoard";
import { RACE_RULES } from "@/lib/algebrakapplopning";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";

export const Route = createFileRoute("/algebrakapplopning")({
  head: () => ({
    meta: [
      { title: "Algebrakapplöpning – Räknebladet" },
      { name: "description", content: "Spela Algebrakapplöpning på smartboard eller skriv ut en spelplan med regler. Träna variabler och uttryck med två tärningar och tre hästar." },
      { property: "og:title", content: "Algebrakapplöpning – Räknebladet" },
      { property: "og:description", content: "Räkna ut uttryck och få dina tre hästar i mål – på tavlan eller med en utskrivbar spelplan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AlgebraRacePage,
});

function AlgebraRacePage() {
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
        <aside className="no-print w-full shrink-0 space-y-5 rounded-lg border bg-card p-5 lg:sticky lg:top-6 lg:w-72">
          <div>
            <h2 className="font-display text-xl font-semibold">Algebrakapplöpning</h2>
            <p className="text-sm font-medium text-muted-foreground">Variabler · uttryck · strategi</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" size="sm" variant={view === "live" ? "default" : "outline"} aria-pressed={view === "live"} onClick={() => setView("live")}>1. På tavlan</Button>
            <Button type="button" size="sm" variant={view === "sheet" ? "default" : "outline"} aria-pressed={view === "sheet"} onClick={() => setView("sheet")}>2. Elevblad</Button>
          </div>
          <p className="text-sm text-muted-foreground">Slå två tärningar, välj en häst och beräkna uttrycket i dess ruta. Först med alla tre hästar i mål vinner.</p>
          {view === "live" && <p className="text-sm text-muted-foreground">Spela 2–3 spelare eller lag.</p>}
          {view === "sheet" && <>
            <p className="text-sm text-muted-foreground">En spelplan med regler för 2–3 spelare. Ta fram två tärningar och tre spelmarkörer per spelare.</p>
            <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
            <div className="space-y-2">
              <Button variant="outline" className="h-auto w-full whitespace-normal" disabled={busy} onClick={exportPdf}><Download />{busy ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}</Button>
              <Button className="w-full" onClick={() => window.print()}><Printer />Skriv ut</Button>
            </div>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </>}
        </aside>
        {view === "live" && <main className="min-w-0 flex-1"><AlgebraRaceLive /><section className="mt-6 border-t pt-4"><h3 className="font-semibold">Så här spelar ni</h3><ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-muted-foreground">{RACE_RULES.map(rule => <li key={rule}>{rule}</li>)}</ol><p className="mt-3 text-xs text-muted-foreground">Efter NCM:s Algebrakapplöpning. Spelbanan är omritad som en slingrande bana. <a className="underline" href="https://ncm.gu.se/wp-content/uploads/2022/01/3A3B_algebrakapplopning.pdf" target="_blank" rel="noreferrer">Originalets spelplan och regler</a></p></section></main>}
        <main {...mainProps} className={`print-area min-w-0 flex-1 flex-col items-center gap-6 overflow-auto ${view === "sheet" ? "flex" : "hidden"}`}><AlgebraRaceSheet /></main>
      </div>
      {preview && <div role="dialog" aria-modal="true" aria-label="Förhandsgranskning av PDF" className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
        <div className="flex max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-lg bg-background p-4">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Förhandsgranskning av PDF</h2><Button variant="outline" onClick={() => setPreview(null)}>Stäng</Button></div>
          <PdfPagesPreview images={preview.images} />
          <Button onClick={() => saveBlob(preview.blob, "algebrakapplopning")}><Download />Ladda ner PDF</Button>
        </div>
      </div>}
    </div>
  );
}

function AlgebraRaceSheet() {
  return <div className="a4-page flex h-[297mm] flex-col">
    <SheetHeader title="Algebrakapplöpning" subtitle="Variabler och uttryck · 2–3 spelare eller lag" score="" />
    <section className="my-[3mm] text-[11px] leading-snug text-sheet-ink game-sheet-instructions">
      <h3 className="mb-1 text-[14px] font-bold">Så här spelar ni</h3>
      <ol className="list-decimal space-y-0.5 pl-5">{RACE_RULES.map(rule => <li key={rule}>{rule}</li>)}</ol>
      <p className="mt-1 font-semibold">Material: två tärningar (röd och grön) och tre spelmarkörer i egen färg per spelare. Följ rutornas nummer och pilar.</p>
    </section>
    <AlgebraRaceBoard paper />
    <div className="mt-[3mm] flex gap-[6mm] text-[11px]"><span>Vinnare: ___________________</span><span>Vilken strategi fungerade bäst? ___________________</span></div>
    <p className="mt-auto pt-[2mm] text-[9px] text-sheet-muted">Efter NCM:s Algebrakapplöpning · ncm.gu.se/stravorna · omritad spelbana med originalets uttryck</p>
  </div>;
}
