import { useEffect, useState } from "react";
import { Maximize, Minimize, RotateCcw, Trophy, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  canPlayChainMove,
  CHAIN_MAX,
  newMultiplicationChainGame,
  playChainMove,
  undoChainMove,
  usedChainNumbers,
} from "@/lib/multiplikationsspel";

export function MultiplicationChainLive() {
  const [game, setGame] = useState(newMultiplicationChainGame);
  const [full, setFull] = useState(false);
  const [error, setError] = useState("");
  const used = usedChainNumbers(game);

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

  function choose(value: number) {
    if (!canPlayChainMove(game, value)) {
      setError(game.last === null
        ? "Starttalet måste vara jämnt och under 50."
        : `Välj ett ledigt tal som är en faktor eller multipel till ${game.last}.`);
      return;
    }
    setError("");
    setGame((current) => playChainMove(current, value));
  }

  function reset() {
    setGame(newMultiplicationChainGame());
    setError("");
  }

  return (
    <section data-multiplication-chain data-full={full} className={full ? "fixed inset-0 z-50 space-y-5 overflow-auto bg-card p-6 sm:p-10" : "w-full space-y-5 rounded-lg border bg-card p-4 sm:p-8"}>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={reset}><RotateCcw />Börja om</Button>
        <Button variant="outline" disabled={game.history.length === 0} onClick={() => { setGame((current) => undoChainMove(current)); setError(""); }}>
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
        <p className={`mt-1 text-muted-foreground ${full ? "text-xl" : "text-base"}`}>
          {game.winner ? "Kedjan kan inte fortsätta." : game.last === null
            ? "Börja med att välja ett jämnt tal under 50."
            : `Välj en ledig faktor eller multipel till ${game.last}.`}
        </p>
      </div>

      {game.winner && <div className={`mx-auto flex max-w-3xl items-center justify-center gap-3 rounded-xl bg-primary p-4 text-center font-bold text-primary-foreground ${full ? "text-2xl" : "text-lg"}`}>
        <Trophy className="shrink-0" aria-hidden="true" />
        Spelare {game.winner === 1 ? 2 : 1} kan inte göra något drag och förlorar.
      </div>}
      {error && <p role="alert" className="text-center font-semibold text-destructive">{error}</p>}

      <div className="mx-auto grid w-full max-w-3xl grid-cols-10 gap-1" aria-label="Hundraruta, talen 1 till 100">
        {Array.from({ length: CHAIN_MAX }, (_, index) => index + 1).map((number) => {
          const player = used.has(number) ? game.history.find((move) => move.value === number)?.player : undefined;
          const isLast = game.last === number;
          return (
            <button
              key={number}
              type="button"
              data-chain-number={number}
              data-last={isLast}
              aria-label={`${number}${player ? `, struket av spelare ${player}` : ""}`}
              disabled={game.winner !== null}
              onClick={() => choose(number)}
              className={`relative aspect-square rounded-[4px] border-2 font-semibold transition-colors disabled:opacity-100 ${isLast ? "border-primary" : "border-border"} ${player ? "bg-secondary text-secondary-foreground" : "bg-background text-foreground hover:bg-accent"}`}
            >
              <span className={`absolute left-1 top-0.5 ${full ? "text-lg" : "text-xs"}`}>{number}</span>
              {player && <span className={`font-bold ${full ? "text-3xl" : "text-xl"}`}>{player === 1 ? "X" : "O"}</span>}
            </button>
          );
        })}
      </div>

      <div className="mx-auto max-w-3xl">
        <h3 className="mb-2 text-lg font-semibold">Talen i kedjan</h3>
        {game.history.length === 0 ? <p className="text-muted-foreground">Inga tal har strukits ännu.</p> : (
          <ol className="flex flex-wrap items-center gap-1.5">
            {game.history.map((move, index) => (
              <li key={index} className="flex items-center gap-1.5">
                {index > 0 && <span aria-hidden="true">→</span>}
                <span className="rounded-md border bg-background px-2.5 py-1 font-semibold">{move.player === 1 ? "X" : "O"} {move.value}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
