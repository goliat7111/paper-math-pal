import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Delete, Eye, EyeOff, Maximize, Minimize, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  applyRule,
  makeSheet,
  ruleLabel,
  ruleFormula,
  STAGES,
  type Rule,
  type Stage,
} from "@/lib/funktionsmaskinen";

type Try = { input: number; output: number; shown: boolean };

/** Svenskt talformat: minustecken och decimalkomma, högst två decimaler. */
export function formatLive(n: number): string {
  const text = String(Math.round(Math.abs(n) * 100) / 100).replace(".", ",");
  return n < 0 ? `\u2212${text}` : text;
}

/** Maskinen som läraren kör inför klassen: stoppa in tal, se vad som kommer ut, avslöja regeln. */
const KEYS = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "\u2212", "0", ","] as const;

export function FunctionMachineLive({
  stage,
  setStage,
  customRules,
  useCustomRules = false,
}: {
  stage: Stage;
  setStage: (s: Stage) => void;
  customRules?: readonly Rule[];
  useCustomRules?: boolean;
}) {
  const [full, setFull] = useState(false);
  const formula = stage === "7-9" || useCustomRules;
  const [seed, setSeed] = useState(1);
  const [tries, setTries] = useState<Try[]>([]);
  const [value, setValue] = useState("");
  const [guessFirst, setGuessFirst] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState("");

  const reset = () => { setTries([]); setRevealed(false); setValue(""); setError(""); };
  const newMachine = () => { setSeed(1 + Math.floor(Math.random() * 1_000_000_000)); reset(); };
  useEffect(newMachine, [stage]);
  useEffect(() => {
    setTries([]);
    setRevealed(false);
    setValue("");
    setError("");
  }, [customRules]);

  // Helskärm för smartboard: sidan täcker skärmen och webbläsarens helskärm slås på om det går.
  useEffect(() => {
    const onChange = () => { if (!document.fullscreenElement) setFull(false); };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  function toggleFull() {
    if (full) {
      setFull(false);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    } else {
      setFull(true);
      void document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }
  const press = (key: string) => setValue((v) => {
    if (key === "\u2212") return v.startsWith("\u2212") ? v.slice(1) : `\u2212${v}`;
    if (key === "," && v.includes(",")) return v;
    return v.length >= 8 ? v : v + key;
  });

  const rule = useMemo(() => {
    if (useCustomRules) {
      if (!customRules?.length) return undefined;
      return customRules[Math.abs(seed) % customRules.length];
    }
    return makeSheet(stage, "rule", 1, seed)[0]?.rule;
  }, [customRules, seed, stage, useCustomRules]);
  const last = tries[tries.length - 1];
  const waiting = last !== undefined && !last.shown;

  function insert(e: FormEvent) {
    e.preventDefault();
    if (!rule) return;
    const input = Number(value.trim().replace(",", ".").replace("\u2212", "-"));
    if (value.trim() === "" || !Number.isFinite(input)) { setError("Skriv ett tal, till exempel 4."); return; }
    setError("");
    setTries((cur) => [...cur.map((t) => ({ ...t, shown: true })), { input, output: applyRule(rule, input), shown: !guessFirst }]);
    setValue("");
  }
  const showLast = () => setTries((cur) => cur.map((t) => ({ ...t, shown: true })));

  return (
    <div data-live-machine data-full={full} className={full ? "fixed inset-0 z-50 space-y-8 overflow-auto bg-card p-6 sm:p-10" : "w-full space-y-6 rounded-lg border bg-card p-4 sm:p-8"}>
      <div className="flex flex-wrap items-center gap-3">
        {full && <div className="flex items-center gap-2" role="group" aria-label="Stadium">
          {STAGES.map((s) => <Button key={s} size="lg" variant={stage === s ? "default" : "outline"} aria-pressed={stage === s} onClick={() => setStage(s)}>Åk {s.replace("-", "–")}</Button>)}
        </div>}
        <Button variant="secondary" disabled={!rule} onClick={newMachine}><Shuffle />Ny maskin</Button>
        <Button variant="outline" disabled={!rule} onClick={() => setRevealed((v) => !v)}>{revealed ? <EyeOff /> : <Eye />}{revealed ? "Dölj regeln" : "Visa regeln"}</Button>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4" checked={guessFirst} onChange={(e) => setGuessFirst(e.target.checked)} />
          Klassen gissar först
        </label>
        <Button className="ml-auto" onClick={toggleFull}>{full ? <Minimize /> : <Maximize />}{full ? "Stäng helskärm" : "Helskärm för smartboard"}</Button>
      </div>

      {rule && <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.4fr)_auto_minmax(0,1fr)]">
        <form onSubmit={insert} className="space-y-2 text-center">
          <label htmlFor="machine-in" className="block text-lg font-semibold">{formula ? "x (in)" : "In"}</label>
          <input id="machine-in" inputMode="decimal" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)}
            className="h-20 w-full rounded-lg border-2 border-input bg-background text-center text-4xl font-bold" />
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Sifferknappar">
            {KEYS.map((k) => <Button key={k} type="button" variant="outline" className={full ? "h-14 text-2xl" : "h-10 text-lg"} onClick={() => press(k)}>{k}</Button>)}
          </div>
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-1.5">
            <Button type="button" variant="outline" size="lg" aria-label="Sudda sista siffran" onClick={() => setValue((v) => v.slice(0, -1))}><Delete /></Button>
            <Button type="submit" size="lg" disabled={waiting}>Stoppa in</Button>
          </div>
        </form>
        <span aria-hidden className="hidden pt-16 text-5xl md:block">→</span>
        <div data-live-rule className={`mt-9 flex min-h-32 items-center justify-center rounded-2xl border-4 border-foreground bg-secondary px-4 py-6 text-center text-3xl font-bold ${full ? "sm:text-6xl" : "sm:text-4xl"}`}>
          {revealed ? (useCustomRules ? ruleFormula(rule) : ruleLabel(rule, stage)) : "?"}
        </div>
        <span aria-hidden className="hidden pt-16 text-5xl md:block">→</span>
        <div className="space-y-2 text-center">
          <p className="text-lg font-semibold">{formula ? "y (ut)" : "Ut"}</p>
          <div data-live-out aria-live="polite" className="flex h-20 items-center justify-center rounded-lg border-2 border-input bg-background text-4xl font-bold text-primary">
            {last === undefined ? "" : last.shown ? formatLive(last.output) : "?"}
          </div>
          <Button variant="outline" className="w-full" disabled={!waiting} onClick={showLast}>Visa vad som kommer ut</Button>
        </div>
      </div>}
      {rule && error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      {rule && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Det här har vi provat</h3>
            <Button
              variant="ghost"
              size="sm"
              disabled={tries.length === 0}
              onClick={reset}
            >
              Rensa tabellen
            </Button>
          </div>
          {tries.length === 0 ? (
            <p className="text-muted-foreground">
              Skriv ett tal i rutan In och tryck på Stoppa in.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tries.map((t, i) => (
                <div
                  key={i}
                  data-live-try
                  className={`overflow-hidden rounded-md border text-center font-semibold ${full ? "min-w-28 text-4xl" : "min-w-20 text-2xl"}`}
                >
                  <div className="border-b bg-muted px-3 py-1">{formatLive(t.input)}</div>
                  <div className="px-3 py-1 text-primary">
                    {t.shown ? formatLive(t.output) : "?"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
