import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Download, Printer, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { FunctionMachineLive } from "@/components/FunctionMachineLive";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import {
  blanks,
  formatNumber,
  generateFunctionSuggestions,
  makeSheet,
  parseCustomRules,
  ruleFormula,
  ruleLabel,
  MACHINES_PER_SHEET,
  ROWS_PER_MACHINE,
  STAGES,
  type Machine,
  type Rule,
  type Stage,
  type TaskType,
} from "@/lib/funktionsmaskinen";

export const Route = createFileRoute("/funktionsmaskinen")({
  head: () => ({ meta: [
    { title: "Funktionsmaskinen – Räknebladet" },
    { name: "description", content: "Kör funktionsmaskinen inför klassen eller skriv ut blad för årskurs 1–3, 4–6 och 7–9: räkna ut vad som kommer ut, vad som gick in eller hitta maskinens regel. Med facit." },
    { property: "og:title", content: "Funktionsmaskinen – Räknebladet" },
    { property: "og:description", content: "Arbetsblad med funktionsmaskiner för låg-, mellan- och högstadiet, med facit på A4." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Funktionsmaskinen,
});

const STAGE_LABELS: Record<Stage, string> = { "1-3": "Årskurs 1–3", "4-6": "Årskurs 4–6", "7-9": "Årskurs 7–9" };
const STAGE_INFO: Record<Stage, string> = {
  "1-3": "Ett steg: plus, minus, dubbelt, hälften och gånger 5 eller 10. Tal upp till 100.",
  "4-6": "De fyra räknesätten med större tal och maskiner med två steg, till exempel · 3 och sedan + 2.",
  "7-9": "Formler med x och y, negativa tal, parenteser, division och x².",
};
const TYPE_OPTIONS: { value: TaskType | "mixed"; label: string }[] = [
  { value: "mixed", label: "Blandat" },
  { value: "forward", label: "Vad kommer ut?" },
  { value: "backward", label: "Vad gick in?" },
  { value: "rule", label: "Hitta regeln" },
];
const PRINT_OPTIONS = [
  { value: "student", label: "Bara elevblad" },
  { value: "key", label: "Bara facit" },
  { value: "both", label: "Elevblad + facit" },
] as const;
type PrintMode = (typeof PRINT_OPTIONS)[number]["value"];

const selectClass = "h-9 w-full rounded-md border border-input bg-background px-2 text-sm";

function CustomFunctionEditor({
  value,
  onChange,
  rules,
  error,
  stage,
  allowNegativeK,
}: {
  value: string;
  onChange: (value: string) => void;
  rules: Rule[];
  error: string;
  stage: Stage;
  allowNegativeK: boolean;
}) {
  return (
    <section className="space-y-2 rounded-md border bg-background p-3">
      <label htmlFor="custom-functions" className="block text-sm font-semibold">
        Egna funktioner (en per rad)
      </label>
      <textarea
        id="custom-functions"
        rows={3}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={"y = 2x + 3\ny = 5x - 4"}
        aria-invalid={Boolean(error)}
        className="w-full rounded-md border border-input bg-card p-2 font-mono text-sm"
      />
      <p className="text-xs text-muted-foreground">
        Skriv en funktion på formen y = kx + m per rad, till exempel y = 2x + 3 eller y = 5x − 4.
        k får inte vara 0. k och m ska vara heltal mellan −1 000 och 1 000.
      </p>
      <div className="space-y-2">
        <p className="text-sm font-semibold">
          Nivån följer valt stadium: enkla (1–3), sammansatta (4–6), svårare (7–9).
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="w-full whitespace-normal"
          onClick={() => {
            const seed = Math.floor(Math.random() * 1_000_000_000);
            const suggestions = generateFunctionSuggestions(stage, seed, allowNegativeK);
            const existing = value.trimEnd();
            onChange(
              existing
                ? `${existing}\n${suggestions.join("\n")}`
                : suggestions.join("\n"),
            );
          }}
        >
          Skapa fem förslag för åk {stage.replace("-", "–")}
        </Button>
        <p className="text-xs text-muted-foreground">
          Enkla har små tal, sammansatta har större faktorer och svårare använder större värden.
          Negativa k-värden används bara om valet är aktiverat.
        </p>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : (
        rules.length > 0 && (
          <div className="text-sm">
            <p className="font-semibold">Funktioner som används:</p>
            <ul className="list-disc pl-5">
              {rules.map((rule, index) => (
                <li key={index}>{ruleFormula(rule)}</li>
              ))}
            </ul>
          </div>
        )
      )}
    </section>
  );
}

function Funktionsmaskinen() {
  const [view, setView] = useState<"live" | "sheet">("live");
  const [stage, setStage] = useState<Stage>("1-3");
  const [type, setType] = useState<TaskType | "mixed">("mixed");
  const [own, setOwn] = useState(true);
  const [useCustomFunctions, setUseCustomFunctions] = useState(false);
  const [customFunctionText, setCustomFunctionText] = useState("");
  const [allowNegativeK, setAllowNegativeK] = useState(false);
  const [showCustomFunctions, setShowCustomFunctions] = useState(true);
  const [mode, setMode] = useState<PrintMode>("student");
  const [seed, setSeed] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();

  const newSeed = () => setSeed(1 + Math.floor(Math.random() * 1_000_000_000));
  useEffect(newSeed, []);

  const parsedCustomFunctions = useMemo(
    () => parseCustomRules(customFunctionText, allowNegativeK),
    [allowNegativeK, customFunctionText],
  );
  const customFunctionError = useCustomFunctions
    ? parsedCustomFunctions.errors.length > 0
      ? parsedCustomFunctions.errors.join(" ")
      : parsedCustomFunctions.rules.length === 0
        ? "Skriv in minst en egen funktion."
        : ""
    : "";
  const activeCustomRules =
    useCustomFunctions && !customFunctionError ? parsedCustomFunctions.rules : undefined;
  const machines = useMemo(
    () => makeSheet(stage, type, MACHINES_PER_SHEET - (own ? 1 : 0), seed, activeCustomRules),
    [stage, type, own, seed, activeCustomRules],
  );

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
          <h2 className="font-display text-xl font-semibold">Funktionsmaskinen</h2>
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" size="sm" variant={view === "live" ? "default" : "outline"} aria-pressed={view === "live"} onClick={() => setView("live")}>1. På tavlan</Button>
            <Button type="button" size="sm" variant={view === "sheet" ? "default" : "outline"} aria-pressed={view === "sheet"} onClick={() => setView("sheet")}>2. Elevblad</Button>
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 size-4"
              checked={useCustomFunctions}
              onChange={(event) => setUseCustomFunctions(event.target.checked)}
            />
            <span>Använd egna funktioner</span>
          </label>
          <fieldset className="space-y-2">
            <legend className="mb-1 text-sm font-medium">Stadium</legend>
            <div className="grid grid-cols-3 gap-2">
              {STAGES.map((s) => (
                <Button key={s} type="button" size="sm" variant={stage === s ? "default" : "outline"} aria-pressed={stage === s} onClick={() => setStage(s)}>
                  {s.replace("-", "–")}
                </Button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              {useCustomFunctions
                ? "Egna funktioner följer y = kx + m. Förslagens nivå följer valt stadium."
                : STAGE_INFO[stage]}
            </p>
          </fieldset>
          {useCustomFunctions && (
            <>
              <label className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  className="mt-0.5 size-4"
                  checked={allowNegativeK}
                  onChange={(event) => setAllowNegativeK(event.target.checked)}
                />
                <span>Tillåt negativa värden på k</span>
              </label>
              <Button
                type="button"
                variant="outline"
                className="w-full whitespace-normal"
                aria-expanded={showCustomFunctions}
                onClick={() => setShowCustomFunctions((visible) => !visible)}
              >
                {showCustomFunctions ? "Dölj egna funktioner" : "Visa egna funktioner"}
              </Button>
              {showCustomFunctions && (
                <CustomFunctionEditor
                  value={customFunctionText}
                  onChange={setCustomFunctionText}
                  rules={parsedCustomFunctions.rules}
                  error={customFunctionError}
                  stage={stage}
                  allowNegativeK={allowNegativeK}
                />
              )}
              {!showCustomFunctions && customFunctionError && (
                <p role="alert" className="text-sm text-destructive">
                  Egna funktioner behöver rättas. Visa dem för att se felet.
                </p>
              )}
            </>
          )}
          {view === "live" && <p className="text-sm text-muted-foreground">Övning 1 – läraren kör maskinen på smartboarden: stoppa in elevernas tal, se vad som kommer ut och låt klassen lista ut regeln innan du visar den.</p>}
          {view === "sheet" && <>
          <p className="text-sm text-muted-foreground">Övning 2 – utskrivna blad med olika in- och utdata som eleverna löser tillsammans.</p>
          <label className="block space-y-1 text-sm font-medium">
            <span>Uppgiftstyp</span>
            <select className={selectClass} value={type} onChange={(e) => setType(e.target.value as TaskType | "mixed")}>
              {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-0.5 size-4" checked={own} onChange={(e) => setOwn(e.target.checked)} />
            <span>Sista rutan: eleven bygger en egen maskin åt en kompis</span>
          </label>
          <label className="block space-y-1 text-sm font-medium">
            <span>Utskrift</span>
            <select className={selectClass} value={mode} onChange={(e) => setMode(e.target.value as PrintMode)}>
              {PRINT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          <Button
            variant="secondary"
            className="w-full"
            disabled={Boolean(customFunctionError)}
            onClick={newSeed}
          >
            <Shuffle />Ny slumpad variant
          </Button>
          <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
          <div className="space-y-2">
            <Button
              variant="outline"
              className="h-auto w-full whitespace-normal"
              disabled={busy || Boolean(customFunctionError)}
              onClick={exportPdf}
            >
              <Download />
              {busy ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}
            </Button>
            <Button
              className="w-full"
              disabled={Boolean(customFunctionError)}
              onClick={() => window.print()}
            >
              <Printer />
              Skriv ut
            </Button>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </>}
        </aside>
        {view === "live" && (
          <main className="min-w-0 flex-1">
            <FunctionMachineLive
              stage={stage}
              setStage={setStage}
              {...(activeCustomRules ? { customRules: activeCustomRules } : {})}
              useCustomRules={useCustomFunctions}
            />
          </main>
        )}
        {view === "sheet" && <main {...mainProps} className="print-area flex min-w-0 flex-1 flex-col items-center gap-6 overflow-auto">
          {customFunctionError ? (
            <p role="alert" className="text-sm text-destructive">
              Korrigera funktionerna i inställningarna för att skapa bladet.
            </p>
          ) : (
            <>
              {mode !== "key" && <Sheet stage={stage} machines={machines} own={own} answers={false} customFunctions={useCustomFunctions} />}
              {mode !== "student" && <Sheet stage={stage} machines={machines} own={own} answers customFunctions={useCustomFunctions} />}
            </>
          )}
        </main>}
      </div>
      {preview && <div role="dialog" aria-modal="true" aria-label="Förhandsgranskning av PDF" className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4">
        <div className="flex max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-lg bg-background p-4">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Förhandsgranskning av PDF</h2><Button variant="outline" onClick={() => setPreview(null)}>Stäng</Button></div>
          <PdfPagesPreview images={preview.images} />
          <Button onClick={() => saveBlob(preview.blob, "funktionsmaskinen")}><Download />Ladda ner PDF</Button>
        </div>
      </div>}
    </div>
  );
}

function Sheet({ stage, machines, own, answers, customFunctions }: { stage: Stage; machines: Machine[]; own: boolean; answers: boolean; customFunctions: boolean }) {
  const formula = stage === "7-9" || customFunctions;
  const total = machines.length + (own ? 1 : 0);
  return (
    <div className="a4-page flex h-[297mm] flex-col" data-sheet={answers ? "key" : "student"}>
      <SheetHeader title={answers ? "Funktionsmaskinen – facit" : "Funktionsmaskinen"} subtitle={STAGE_LABELS[stage]} score={answers ? "" : `/ ${total}`} />
      <section className="my-[3mm] text-[12px] leading-snug text-sheet-ink game-sheet-instructions">
        <h3 className="mb-1 text-[14px] font-bold">Så här fungerar maskinen</h3>
        <ol className="list-decimal space-y-0.5 pl-5">
          <li>Ett tal går in i maskinen. Maskinen gör alltid samma sak med talet – det är maskinens regel.</li>
          <li>{formula ? "Talet som går in kallas x och talet som kommer ut kallas y." : "Ett nytt tal kommer ut på andra sidan."}</li>
          <li>Fyll i de tomma rutorna. Står det ett frågetecken på maskinen ska du lista ut regeln{formula ? " och skriva den som en formel" : ""}.</li>
          <li>Arbeta tillsammans och förklara för varandra hur ni tänker.</li>
        </ol>
      </section>
      <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-[4mm]">
        {machines.map((m, i) => <MachineBox key={i} n={i + 1} machine={m} stage={stage} formula={formula} answers={answers} />)}
        {own && <OwnMachine n={total} formula={formula} />}
      </div>
    </div>
  );
}

const HEADINGS: Record<TaskType, string> = { forward: "Vad kommer ut?", backward: "Vad gick in?", rule: "Vilken regel har maskinen?" };

function MachineGraphic({ label, formula, answer }: { label: string; formula: boolean; answer?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-[2mm] text-[12px] text-sheet-ink">
      <span className="shrink-0 whitespace-nowrap font-semibold">{formula ? "x" : "In"}</span>
      <span className="shrink-0" aria-hidden>→</span>
      <div data-machine-rule className={`flex h-[14mm] min-w-[42mm] items-center justify-center whitespace-nowrap rounded-[3mm] border-2 border-sheet-ink bg-sheet-grid px-[3mm] text-[16px] font-bold ${answer ? "text-sheet-answer" : ""}`}>
        {label}
      </div>
      <span className="shrink-0" aria-hidden>→</span>
      <span className="shrink-0 whitespace-nowrap font-semibold">{formula ? "y" : "Ut"}</span>
    </div>
  );
}

function ValueTable({ formula, cells }: { formula: boolean; cells: { input: string; output: string; inputAnswer?: boolean; outputAnswer?: boolean }[] }) {
  const cell = "h-[9mm] border border-sheet-ink text-center text-[15px]";
  return (
    <table className="w-full table-fixed border-collapse text-sheet-ink">
      <tbody>
        <tr><th className="w-[11mm] border border-sheet-ink text-[12px]">{formula ? "x" : "In"}</th>{cells.map((c, i) => <td key={i} className={`${cell} ${c.inputAnswer ? "font-bold text-sheet-answer" : ""}`}>{c.input}</td>)}</tr>
        <tr><th className="w-[11mm] border border-sheet-ink text-[12px]">{formula ? "y" : "Ut"}</th>{cells.map((c, i) => <td key={i} className={`${cell} ${c.outputAnswer ? "font-bold text-sheet-answer" : ""}`}>{c.output}</td>)}</tr>
      </tbody>
    </table>
  );
}

function Frame({ n, heading, children }: { n: number; heading: string; children: ReactNode }) {
  return (
    <div data-machine className="flex min-h-0 flex-col justify-between gap-[2mm] rounded-[2mm] border border-sheet-line p-[3mm] text-sheet-ink">
      <p className="text-[13px]"><span className="mr-[2mm] text-[15px] font-bold">{n}</span>{heading}</p>
      {children}
    </div>
  );
}

function MachineBox({ n, machine, stage, formula, answers }: { n: number; machine: Machine; stage: Stage; formula: boolean; answers: boolean }) {
  const empty = blanks(machine);
  const hidden = machine.type === "rule";
  const cells = machine.inputs.map((x, i) => {
    const b = empty[i] ?? { input: false, output: false };
    return {
      input: b.input && !answers ? "" : formatNumber(x),
      output: b.output && !answers ? "" : formatNumber(machine.outputs[i] ?? 0),
      inputAnswer: b.input && answers,
      outputAnswer: b.output && answers,
    };
  });
  return (
    <Frame n={n} heading={HEADINGS[machine.type]}>
      <MachineGraphic formula={formula} label={hidden && !answers ? "?" : formula ? ruleFormula(machine.rule) : ruleLabel(machine.rule, stage)} answer={hidden && answers} />
      <ValueTable formula={formula} cells={cells} />
      <p className="text-[12px]">{hidden ? (answers ? <>Regel: <span className="font-bold text-sheet-answer">{formula ? ruleFormula(machine.rule) : ruleLabel(machine.rule, stage)}</span></> : formula ? "Regel:  y = ______________________" : "Regel: ________________________") : "\u00a0"}</p>
    </Frame>
  );
}

function OwnMachine({ n, formula }: { n: number; formula: boolean }) {
  return (
    <Frame n={n} heading="Bygg en egen maskin. Låt en kompis lista ut regeln!">
      <MachineGraphic formula={formula} label="" />
      <ValueTable formula={formula} cells={Array.from({ length: ROWS_PER_MACHINE }, () => ({ input: "", output: "" }))} />
      <p className="text-[12px]">{formula ? "Regel:  y = ______________________" : "Regel: ________________________"}</p>
    </Frame>
  );
}
