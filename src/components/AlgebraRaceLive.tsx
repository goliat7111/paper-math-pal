import { useEffect, useState } from "react";
import { Dices, Maximize, Minimize, RotateCcw, Undo2, Delete, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlgebraRaceBoard } from "@/components/AlgebraRaceBoard";
import { expressionAt, moveHorse, newRace, raceSteps, RACE_GOAL, type Dice, type RaceGame } from "@/lib/algebrakapplopning";

export function AlgebraRaceLive() {
  const [game, setGame] = useState(() => newRace());
  const [history, setHistory] = useState<RaceGame[]>([]);
  const [dice, setDice] = useState<Dice>([1, 1]);
  const [rolled, setRolled] = useState(false);
  const [horse, setHorse] = useState<number | null>(null);
  const [answer, setAnswer] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [full, setFull] = useState(false);
  const position = horse === null ? undefined : game.horses[game.turn]?.[horse];
  const steps = position === undefined ? undefined : raceSteps(position, dice);

  useEffect(() => {
    const change = () => { if (!document.fullscreenElement) setFull(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setFull(false); };
    document.addEventListener("fullscreenchange", change);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("fullscreenchange", change); document.removeEventListener("keydown", escape); };
  }, []);
  function toggleFull() {
    if (full) { setFull(false); if (document.fullscreenElement) void document.exitFullscreen().catch(() => {}); }
    else { setFull(true); void document.documentElement.requestFullscreen?.().catch(() => {}); }
  }
  function clearTurn() { setRolled(false); setHorse(null); setAnswer(""); setError(""); setRevealed(false); }
  function reset(players = game.players) { setGame(newRace(players)); setHistory([]); clearTurn(); setMessage(""); }
  function move() {
    if (!rolled || horse === null || steps === undefined) return;
    if (answer.trim() === "" || Number(answer.replace(",", ".")) !== steps) { setError("Inte riktigt. Räkna ut uttrycket igen."); return; }
    const next = moveHorse(game, horse, dice);
    setHistory(old => [...old, game]); setGame(next);
    setMessage(`Spelare ${["A", "B", "C"][game.turn]}, häst ${horse + 1}: ${steps === 0 ? "värdet blev 0 – tillbaka till start." : `${steps} steg.`}`);
    clearTurn();
  }
  return <section data-algebra-live data-full={full} className={full ? "fixed inset-0 z-50 overflow-auto bg-background p-4 sm:p-6" : "w-full space-y-4"}>
    <div className="mb-4 flex flex-wrap gap-2">
      <Button variant="secondary" onClick={() => reset()}><RotateCcw />Börja om</Button>
      <Button variant="outline" disabled={!history.length} onClick={() => { const previous = history.at(-1); if (!previous) return; setGame(previous); setHistory(old => old.slice(0, -1)); clearTurn(); setMessage(""); }}><Undo2 />Ångra</Button>
      <Button className="ml-auto" onClick={toggleFull}>{full ? <Minimize /> : <Maximize />}{full ? "Stäng helskärm" : "Helskärm för smartboard"}</Button>
    </div>
    <div className={`grid gap-5 ${full ? "lg:grid-cols-[minmax(0,1fr)_340px]" : "xl:grid-cols-[minmax(0,1fr)_300px]"}`}>
      <AlgebraRaceBoard game={game} />
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2"><span className="font-semibold">Spelare / lag</span><div className="flex gap-1">{[2, 3].map(n => <Button key={n} variant={game.players === n ? "default" : "outline"} aria-pressed={game.players === n} disabled={history.length > 0 || rolled} onClick={() => reset(n)}>{n}</Button>)}</div></div>
        <h2 aria-live="polite" className="text-center text-2xl font-bold">{game.winner === null ? `Spelare ${["A", "B", "C"][game.turn]}:s tur` : `Spelare ${["A", "B", "C"][game.winner]} vann!`}</h2>
        {game.winner === null && <>
          <div className="grid grid-cols-2 gap-3">{dice.map((value, index) => <div key={index} className="space-y-2"><div className={`rounded border p-3 text-center ${index === 0 ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground"}`}><span className="text-sm">{index === 0 ? "Röd · r" : "Grön · g"}</span><p className="text-4xl font-bold">{value}</p></div><div className="grid grid-cols-3 gap-1">{[1, 2, 3, 4, 5, 6].map(n => <Button key={n} size="sm" disabled={rolled} aria-label={`${index === 0 ? "Röd" : "Grön"} tärning ${n}`} variant={value === n ? "secondary" : "outline"} onClick={() => setDice(old => index === 0 ? [n, old[1]] : [old[0], n])}>{n}</Button>)}</div></div>)}</div>
          <div className="grid grid-cols-2 gap-2"><Button disabled={rolled} onClick={() => { setDice([Math.floor(Math.random() * 6) + 1, Math.floor(Math.random() * 6) + 1]); setRolled(true); setMessage(""); }}><Dices />Slå tärningar</Button><Button disabled={rolled} variant="outline" onClick={() => { setRolled(true); setMessage(""); }}>Använd dessa</Button></div>
          <div><h3 className="mb-2 font-semibold">Välj en egen häst</h3><div className="grid grid-cols-3 gap-2">{game.horses[game.turn]?.map((pos, index) => <Button key={index} className="h-auto flex-col py-2" disabled={!rolled || pos === RACE_GOAL} variant={horse === index ? "default" : "outline"} aria-pressed={horse === index} onClick={() => { setHorse(index); setAnswer(""); setRevealed(false); setError(""); }}><span>Häst {index + 1}</span><span className="text-xs">{pos === 0 ? "Start" : pos === RACE_GOAL ? "I mål" : `Ruta ${pos}`}</span></Button>)}</div></div>
          {position !== undefined && <div className="space-y-3 border-t pt-3">
            <p className="text-center text-2xl font-bold">{expressionAt(position).label}</p>
            <label className="block font-semibold">Uttryckets värde<input aria-label="Uttryckets värde" inputMode="numeric" value={answer} onChange={e => { setAnswer(e.target.value); setError(""); }} onKeyDown={e => { if (e.key === "Enter") move(); }} className="mt-1 h-12 w-full rounded border bg-card px-3 text-center text-2xl" /></label>
            <div className="grid grid-cols-3 gap-1">{["1", "2", "3", "4", "5", "6", "7", "8", "9", "−", "0", "delete"].map(key => <Button key={key} variant="outline" aria-label={key === "delete" ? "Sudda sista siffran" : key === "−" ? "Byt tecken" : `Siffra ${key}`} onClick={() => { setAnswer(old => key === "delete" ? old.slice(0, -1) : key === "−" ? old.startsWith("-") ? old.slice(1) : `-${old}` : old + key); setError(""); }}>{key === "delete" ? <Delete /> : key}</Button>)}</div>
            {error && <p role="alert" className="font-semibold text-destructive">{error}</p>}
            <Button className="w-full" onClick={move}>Flytta hästen</Button>
            <Button variant="ghost" className="w-full" onClick={() => setRevealed(v => !v)}><Eye />{revealed ? "Dölj svaret" : "Visa svaret"}</Button>
            {revealed && <p className="text-center font-semibold">r = {dice[0]}, g = {dice[1]} → {steps} steg</p>}
          </div>}
        </>}
        {message && <p role="status" className="border-t pt-3 font-semibold">{message}</p>}
      </div>
    </div>
  </section>;
}