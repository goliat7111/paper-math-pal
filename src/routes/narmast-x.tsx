import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ZoomControls } from "@/components/ZoomControls";
import { SheetHeader } from "@/components/SheetHeader";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import {
  ALL_OPS,
  describeOps,
  EXAMPLE_DICE,
  findExample,
  OP_NAMES,
  type Op,
} from "@/lib/narmast-x";

export const Route = createFileRoute("/narmast-x")({
  head: () => ({
    meta: [
      { title: "Närmast X – Räknebladet" },
      {
        name: "description",
        content:
          "Tärningsspelet Närmast X: välj måltal, antal tärningar och räknesätt och skriv ut regler och protokoll på A4.",
      },
      { property: "og:title", content: "Närmast X – Räknebladet" },
      {
        property: "og:description",
        content: "Skriv ut regler och elevprotokoll för tärningsspelet Närmast X.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NarmastX,
});

function NarmastX() {
  const [target, setTarget] = useState(24);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [dice, setDice] = useState(4);
  const [ops, setOps] = useState<Op[]>(["+", "−", "×"]);
  const [rounds, setRounds] = useState(8);
  const [useAll, setUseAll] = useState(true);
  const [parens, setParens] = useState(true);
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();

  const example = useMemo(
    () => findExample(EXAMPLE_DICE.slice(0, dice), ops, target, parens),
    [dice, ops, target, parens],
  );
  const toggleOp = (op: Op) =>
    setOps((cur) => {
      const next = cur.includes(op) ? cur.filter((o) => o !== op) : [...cur, op];
      return next.length === 0 ? cur : ALL_OPS.filter((o) => next.includes(o));
    });
  const opsText = describeOps(ops);
  const startValue = direction === "up" ? 0 : target;
  const goal = direction === "up" ? target : 0;
  const printTitle = direction === "up" ? `Från 0 till ${target}` : `Från ${target} till 0`;
  const rules = [
    `Slå ${dice} tärningar och skriv upp vad de visar.`,
    `Räkna med ${opsText}${ops.length > 1 ? " – välj ett eller flera av räknesätten" : ""}. ${
      useAll ? "Alla tärningar ska användas" : "Du väljer själv vilka tärningar du använder"
    }, varje tärning högst en gång. ${
      parens ? "Parenteser är tillåtna." : "Parenteser är inte tillåtna."
    }`,
    direction === "up"
      ? "Börja på 0 och lägg tärningarnas resultat till ditt aktuella tal."
      : `Börja på ${target} och dra tärningarnas resultat från ditt aktuella tal.`,
    `Försök nå ${goal}. Skriv ditt tal före och efter varje omgång.`,
    `Efter sista omgången är avståndet till ${goal} dina poäng. Exakt ${goal} ger 0 poäng. Lägst poäng vinner.`,
  ];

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
  const cols = `10mm 20mm ${dice * 9 + 4}mm minmax(0, 1fr) 22mm 20mm`;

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
          <h2 className="font-display text-xl font-semibold">Närmast X</h2>
          <div className="flex gap-4">
            <label className="block text-sm font-medium">
              Talet X
              <input
                type="number"
                min={1}
                max={9999}
                className="mt-2 block w-24 rounded-md border bg-background p-2"
                value={target}
                onChange={(e) =>
                  setTarget(Math.min(9999, Math.max(1, Math.round(Number(e.target.value) || 1))))
                }
              />
            </label>
            <label className="block text-sm font-medium">
              Antal tärningar
              <select
                className="mt-2 block w-auto rounded-md border bg-background p-2"
                value={dice}
                onChange={(e) => setDice(Number(e.target.value))}
              >
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium">
            Spelvariant
            <select
              className="mt-2 block w-full rounded-md border bg-background p-2"
              value={direction}
              onChange={(e) => setDirection(e.target.value === "down" ? "down" : "up")}
            >
              <option value="up">Från 0 till X</option>
              <option value="down">Från X till 0</option>
            </select>
          </label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Räknesätt</legend>
            <div className="flex flex-wrap gap-2">
              {ALL_OPS.map((op) => (
                <button
                  key={op}
                  type="button"
                  aria-pressed={ops.includes(op)}
                  aria-label={OP_NAMES[op]}
                  title={OP_NAMES[op]}
                  onClick={() => toggleOp(op)}
                  className={`h-10 w-10 rounded-md border text-lg font-semibold ${ops.includes(op) ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-accent"}`}
                >
                  {op}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={useAll} onChange={(e) => setUseAll(e.target.checked)} />
            Alla tärningar måste användas
          </label>
          <div className="flex items-center justify-between gap-3 text-sm font-medium">
            <span id="parens-label">Parenteser</span>
            <button
              type="button"
              role="switch"
              aria-checked={parens}
              aria-labelledby="parens-label"
              onClick={() => setParens((v) => !v)}
              className={`h-9 min-w-28 rounded-md border px-3 text-sm font-semibold ${parens ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-accent"}`}
            >
              {parens ? "Tillåtna" : "Inte tillåtna"}
            </button>
          </div>
          <label className="block text-sm font-medium">
            Antal omgångar
            <select
              className="mt-2 block w-auto rounded-md border bg-background p-2"
              value={rounds}
              onChange={(e) => setRounds(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>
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
            <SheetHeader title={printTitle} subtitle={`Mattespel · ${dice} tärningar`} score="p" />
            <section className="mt-[5mm] rounded-md border border-sheet-ink px-[5mm] py-[3mm] text-[12.5px] leading-snug text-sheet-ink game-sheet-instructions">
              <h3 className="mb-1 text-[14px] font-bold">Så här spelar du</h3>
              <ol className="list-decimal space-y-0.5 pl-5">
                {rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ol>
              {example && (
                <p className="mt-2 border-t border-sheet-ink/40 pt-2">
                  <strong>Exempel:</strong> Tärningarna visar {example.dice.join(", ")}.{" "}
                  <span className="whitespace-nowrap font-semibold">
                    {direction === "up"
                      ? `${startValue} + (${example.expression}) = ${startValue + example.value}`
                      : `${startValue} − (${example.expression}) = ${startValue - example.value}`}
                  </span>
                  . Avstånd till {goal}:{" "}
                  <strong>
                    {Math.abs(
                      goal - (direction === "up" ? example.value : startValue - example.value),
                    )}
                  </strong>
                  .
                </p>
              )}
            </section>
            <div className="mt-[5mm] flex min-h-0 flex-1 flex-col text-sheet-ink">
              <div
                className="grid border-x border-t border-b-2 border-sheet-ink text-center text-[11px] font-bold leading-tight"
                style={{ gridTemplateColumns: cols }}
              >
                {[
                  "Nr",
                  "Tal före",
                  "Tärningarna visade",
                  "Så här räknade jag",
                  "Tal efter",
                  `Avstånd till ${goal}`,
                ].map((h, i) => (
                  <div
                    key={h}
                    className={`flex items-center justify-center px-1 py-[2mm] ${i ? "border-l border-sheet-ink" : ""}`}
                  >
                    {h}
                  </div>
                ))}
              </div>
              {Array.from({ length: rounds }, (_, r) => (
                <div
                  key={r}
                  className="grid max-h-[26mm] min-h-0 flex-1 border-x border-b border-sheet-ink"
                  style={{ gridTemplateColumns: cols }}
                >
                  <div className="flex items-center justify-center text-[15px] font-bold">
                    {r + 1}
                  </div>
                  <div className="flex items-center justify-center border-l border-sheet-ink">
                    {r === 0 ? startValue : ""}
                  </div>
                  <div className="flex items-center justify-center gap-[1mm] border-l border-sheet-ink">
                    {Array.from({ length: dice }, (_, d) => (
                      <span
                        key={d}
                        className="inline-block h-[8mm] w-[8mm] rounded-[1.5mm] border border-sheet-ink"
                      />
                    ))}
                  </div>
                  <div className="border-l border-sheet-ink" />
                  <div className="border-l border-sheet-ink" />
                  <div className="border-l border-sheet-ink" />
                </div>
              ))}
              <div
                className="grid border-x border-b border-sheet-ink"
                style={{ gridTemplateColumns: "minmax(0, 1fr) 20mm" }}
              >
                <div className="flex items-center justify-end px-[3mm] py-[3.5mm] text-[13px] font-bold">
                  Slutpoäng (avstånd till målet):
                </div>
                <div className="border-l-2 border-sheet-ink" />
              </div>
            </div>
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
            <button
              className={actionClass}
              onClick={() => saveBlob(preview.blob, `narmast-${target}-${dice}-tarningar`)}
            >
              Ladda ner PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
