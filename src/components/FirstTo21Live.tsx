import { useEffect, useState } from "react";
import { Maximize, Minimize, RotateCcw, Trophy, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  allowedSteps,
  newTwentyOneGame,
  playTwentyOne,
  undoTwentyOne,
  TWENTY_ONE_TARGET,
  type Step,
} from "@/lib/forst-till-21";

export function FirstTo21Live() {
  const [game, setGame] = useState(newTwentyOneGame);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false);
    };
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

  const play = (step: Step) => setGame((current) => playTwentyOne(current, step));
  const reset = () => setGame(newTwentyOneGame());
  const allowed = allowedSteps(game.total);

  return (
    <section
      data-first-to-21
      data-full={full}
      className={full ? "fixed inset-0 z-50 space-y-8 overflow-auto bg-card p-6 sm:p-10" : "w-full space-y-6 rounded-lg border bg-card p-4 sm:p-8"}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={reset}><RotateCcw />Börja om</Button>
        <Button variant="outline" disabled={game.history.length === 0} onClick={() => setGame((current) => undoTwentyOne(current))}>
          <Undo2 />Ångra sista draget
        </Button>
        <Button className="ml-auto" onClick={toggleFull}>
          {full ? <Minimize /> : <Maximize />}{full ? "Stäng helskärm" : "Helskärm för smartboard"}
        </Button>
      </div>

      <div className="text-center" aria-live="polite">
        <p className={`font-semibold ${full ? "text-3xl" : "text-xl"}`}>
          {game.winner ? `Spelare ${game.winner} vann!` : `Spelare ${game.currentPlayer}:s tur`}
        </p>
        <div className={`mx-auto mt-3 flex items-center justify-center rounded-2xl border-4 border-primary bg-primary/10 font-bold text-primary ${full ? "h-48 w-48 text-8xl" : "h-32 w-32 text-6xl"}`}>
          {game.total}
        </div>
        <p className={`mt-3 text-muted-foreground ${full ? "text-2xl" : "text-base"}`}>Målet är {TWENTY_ONE_TARGET}</p>
      </div>

      {game.winner ? (
        <div className={`mx-auto flex max-w-xl items-center justify-center gap-3 rounded-xl bg-primary p-5 text-center font-bold text-primary-foreground ${full ? "text-4xl" : "text-2xl"}`}>
          <Trophy className="shrink-0" aria-hidden="true" />Spelare {game.winner} nådde exakt 21!
        </div>
      ) : (
        <div className="mx-auto grid max-w-2xl grid-cols-3 gap-4" role="group" aria-label={`Spelare ${game.currentPlayer}:s drag`}>
          {([1, 2, 3] as const).map((step) => (
            <Button
              key={step}
              aria-label={`Lägg till ${step}`}
              disabled={!allowed.includes(step)}
              className={full ? "h-28 text-5xl" : "h-20 text-4xl"}
              onClick={() => play(step)}
            >
              +{step}
            </Button>
          ))}
        </div>
      )}

      <div>
        <h3 className={`mb-3 text-center font-semibold ${full ? "text-2xl" : "text-lg"}`}>Tallinje till 21</h3>
        <div className="grid grid-cols-11 gap-1.5" aria-label="Talen 0 till 21">
          {Array.from({ length: TWENTY_ONE_TARGET + 1 }, (_, number) => (
            <div
              key={number}
              data-track-number={number}
              data-current={number === game.total}
              className={`flex items-center justify-center rounded-md border font-bold ${full ? "h-14 text-2xl" : "h-10 text-lg"} ${number === game.total ? "border-primary bg-primary text-primary-foreground" : number < game.total ? "bg-secondary text-secondary-foreground" : "bg-background text-foreground"}`}
            >
              {number}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-lg font-semibold">Spelets drag</h3>
        {game.history.length === 0 ? (
          <p className="text-muted-foreground">Börja på 0. Spelare 1 väljer +1, +2 eller +3.</p>
        ) : (
          <ol className="flex flex-wrap gap-2">
            {game.history.map((move, index) => (
              <li key={index} className={`rounded-md border bg-background px-3 py-2 font-semibold ${full ? "text-xl" : "text-sm"}`}>
                Spelare {move.player}: {move.from} + {move.step} = {move.to}
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
