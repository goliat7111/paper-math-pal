import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Eye, EyeOff, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { applyRule, makeSheet, ruleLabel, type Stage } from "@/lib/funktionsmaskinen";

type Try = { input: number; output: number; shown: boolean };

/** Svenskt talformat: minustecken och decimalkomma, högst två decimaler. */
export function formatLive(n: number): string {
  const text = String(Math.round(Math.abs(n) * 100) / 100).replace(".", ",");
  return n < 0 ? `\u2212${text}` : text;
}

/** Maskinen som läraren kör inför klassen: stoppa in tal, se vad som kommer ut, avslöja regeln. */
export function FunctionMachineLive({ stage }: { stage: Stage }) {
  const formula = stage === "7-9";
  const [seed, setSeed] = useState(1);
  const [tries, setTries] = useState<Try[]>([]);
  const [value, setValue] = useState("");
  const [guessFirst, setGuessFirst] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState("");

  const reset = () => { setTries([]); setRevealed(false); setValue(""); setError(""); };
  const newMachine = () => { setSeed(1 + Math.floor(Math.random() * 1_000_000_000)); reset(); };
  useEffect(newMachine, [stage]);

  const rule = useMemo(() => makeSheet(stage, "rule", 1, seed)[0]?.rule, [stage, seed]);
  if (!rule) return null;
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
    <div className="w-full space-y-6 rounded-lg border bg-card p-4 sm:p-8">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={newMachine}><Shuffle />Ny maskin</Button>
        <Button variant="outline" onClick={() => setRevealed((v) => !v)}>{revealed ? <EyeOff /> : <Eye />}{revealed ? "Dölj regeln" : "Visa regeln"}</Button>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="size-4" checked={guessFirst} onChange={(e) => setGuessFirst(e.target.checked)} />
          Klassen gissar först
        </label>
      </div>

      <div className="grid items-center gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.4fr)_auto_minmax(0,1fr)]">
        <form onSubmit={insert} className="space-y-2 text-center">
          <label htmlFor="machine-in" className="block text-lg font-semibold">{formula ? "x (in)" : "In"}</label>
          <input id="machine-in" inputMode="decimal" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value)}
            className="h-20 w-full rounded-lg border-2 border-input bg-background text-center text-4xl font-bold" />
          <Button type="submit" className="w-full" disabled={waiting}>Stoppa in</Button>
        </form>
        <span aria-hidden className="hidden text-5xl md:block">→</span>
        <div data-live-rule className="flex min-h-32 items-center justify-center rounded-2xl border-4 border-foreground bg-secondary px-4 py-6 text-center text-3xl font-bold sm:text-4xl">
          {revealed ? ruleLabel(rule, stage) : "?"}
        </div>
        <span aria-hidden className="hidden text-5xl md:block">→</span>
        <div className="space-y-2 text-center">
          <p className="text-lg font-semibold">{formula ? "y (ut)" : "Ut"}</p>
          <div data-live-out aria-live="polite" className="flex h-20 items-center justify-center rounded-lg border-2 border-input bg-background text-4xl font-bold text-primary">
            {last === undefined ? "" : last.shown ? formatLive(last.output) : "?"}
          </div>
          <Button variant="outline" className="w-full" disabled={!waiting} onClick={showLast}>Visa vad som kommer ut</Button>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Det här har vi provat</h3>
          <Button variant="ghost" size="sm" disabled={tries.length === 0} onClick={reset}>Rensa tabellen</Button>
        </div>
        {tries.length === 0
          ? <p className="text-muted-foreground">Skriv ett tal i rutan In och tryck på Stoppa in.</p>
          : <div className="flex flex-wrap gap-2">
              {tries.map((t, i) => (
                <div key={i} data-live-try className="min-w-20 overflow-hidden rounded-md border text-center text-2xl font-semibold">
                  <div className="border-b bg-muted px-3 py-1">{formatLive(t.input)}</div>
                  <div className="px-3 py-1 text-primary">{t.shown ? formatLive(t.output) : "?"}</div>
                </div>
              ))}
            </div>}
      </div>
    </div>
  );
}
