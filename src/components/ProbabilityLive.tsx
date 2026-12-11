import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Maximize, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Fraction, ProbabilityQuestion } from "@/lib/sannolikhet";

/** Bråk skrivet med bråkstreck. */
export function Frac({ value, className = "" }: { value: Fraction; className?: string }) {
  return (
    <span className={`inline-flex flex-col items-center align-middle leading-none ${className}`} aria-label={`${value[0]} av ${value[1]}`}>
      <span className="px-[0.2em] pb-[0.1em]">{value[0]}</span>
      <span className="border-t-[0.08em] border-current px-[0.2em] pt-[0.1em]">{value[1]}</span>
    </span>
  );
}

const LETTERS = ["A", "B", "C", "D"] as const;

/** Sannolikhetsfrågorna en i taget på tavlan: klassen väljer alternativ eller läraren visar svaret. */
export function ProbabilityLive({ questions }: { questions: ProbabilityQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => { setIndex(0); setChosen(null); setShown(false); }, [questions]);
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
  const go = (step: number) => { setIndex((i) => Math.min(questions.length - 1, Math.max(0, i + step))); setChosen(null); setShown(false); };

  const q = questions[index];
  if (!q) return null;
  const isCorrect = (o: Fraction) => o[0] === q.answer[0] && o[1] === q.answer[1];
  const done = shown || (chosen !== null && q.options !== null && isCorrect(q.options[chosen] as Fraction));

  return (
    <div data-live-probability data-full={full} className={full ? "fixed inset-0 z-50 flex flex-col gap-8 overflow-auto bg-card p-6 sm:p-10" : "flex w-full flex-col gap-6 rounded-lg border bg-card p-4 sm:p-8"}>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="lg" disabled={index === 0} onClick={() => go(-1)}><ChevronLeft />Förra</Button>
        <span data-live-counter className="text-lg font-semibold">Fråga {index + 1} av {questions.length}</span>
        <Button size="lg" disabled={index === questions.length - 1} onClick={() => go(1)}>Nästa<ChevronRight /></Button>
        <Button variant="outline" onClick={() => setShown(true)} disabled={shown}><Eye />Visa svaret</Button>
        <Button className="ml-auto" onClick={toggleFull}>{full ? <Minimize /> : <Maximize />}{full ? "Stäng helskärm" : "Helskärm för smartboard"}</Button>
      </div>

      <p data-live-question className={`font-semibold leading-snug ${full ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"}`}>{q.text}</p>

      {q.options
        ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {q.options.map((o, i) => {
              const right = isCorrect(o);
              const state = (shown && right) || (chosen === i && right) ? "right" : chosen === i ? "wrong" : "idle";
              return (
                <button key={i} type="button" data-option data-state={state} onClick={() => setChosen(i)}
                  className={`flex items-center justify-center gap-5 rounded-xl border-4 px-4 py-6 font-bold ${full ? "text-5xl" : "text-4xl"} ${state === "right" ? "border-primary bg-primary text-primary-foreground" : state === "wrong" ? "border-destructive bg-destructive/10 text-destructive" : "border-border bg-background hover:bg-secondary"}`}>
                  <span className="text-2xl font-semibold opacity-70">{LETTERS[i]}</span><Frac value={o} />
                </button>
              );
            })}
          </div>
        : <p className="text-xl text-muted-foreground">Svara i förkortad bråkform. Tryck på ”Visa svaret” när klassen har bestämt sig.</p>}

      <div aria-live="polite" className="min-h-24">
        {chosen !== null && !done && <p className="text-2xl font-semibold text-destructive">Inte riktigt – prova igen!</p>}
        {done && <p data-live-answer className={`flex flex-wrap items-center gap-4 font-semibold text-primary ${full ? "text-4xl" : "text-2xl"}`}>
          <span>Rätt svar: {q.favourable} av {q.total} möjliga</span><span>=</span><Frac value={q.answer} className={full ? "text-5xl" : "text-4xl"} />
        </p>}
      </div>
    </div>
  );
}
