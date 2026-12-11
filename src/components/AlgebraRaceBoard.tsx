import { Flag, Footprints } from "lucide-react";
import { EXPRESSIONS, RACE_GOAL, type RaceGame } from "@/lib/algebrakapplopning";

export function AlgebraRaceBoard({ game, paper = false }: { game?: RaceGame; paper?: boolean }) {
  return <div data-algebra-board className={paper ? "text-sheet-ink" : "w-full"}>
    <div className={`mb-2 flex items-center gap-2 border p-2 font-bold ${paper ? "border-sheet-ink" : "bg-muted"}`}><Footprints size={18} />Start · r + g
      {game?.horses.map((horses, p) => <span key={p} className="ml-2 text-sm">{["A", "B", "C"][p]}: {horses.filter(pos => pos === 0).length} hästar</span>)}
    </div>
    <div className="grid grid-cols-4 border-l border-t" aria-label="Spelbana med 24 rutor">
      {Array.from({ length: 24 }, (_, cell) => {
        const row = Math.floor(cell / 4);
        const col = cell % 4;
        const index = row * 4 + (row % 2 === 0 ? col : 3 - col);
        const position = index + 1;
        const expression = EXPRESSIONS[index];
        const tokens = game?.horses.flatMap((horses, player) => horses.flatMap((pos, horse) => pos === position ? [{ player, horse }] : [])) ?? [];
        return <div key={position} data-race-cell={position} className={`relative flex flex-col border-b border-r ${paper ? "h-[27mm] border-sheet-ink p-[2mm]" : "min-h-24 bg-card p-2 sm:min-h-28"}`}>
          <div className={`flex items-center justify-between ${paper ? "text-[10px]" : "text-xs text-muted-foreground"}`}><span>{position}</span><span aria-hidden="true">{index % 4 === 3 ? "↓" : row % 2 === 0 ? "→" : "←"}</span></div>
          <p className={`my-auto text-center font-bold ${paper ? "text-[16px]" : "text-base sm:text-xl"}`}>{expression?.label}</p>
          {!paper && <div className="flex min-h-5 flex-wrap justify-center gap-1">{tokens.map(({ player, horse }) => <span key={`${player}-${horse}`} className={`rounded px-1 text-xs font-bold ${player === 0 ? "bg-primary text-primary-foreground" : player === 1 ? "bg-destructive text-destructive-foreground" : "bg-foreground text-background"}`}>{["A", "B", "C"][player]}{horse + 1}</span>)}</div>}
        </div>;
      })}
    </div>
    <div className={`mt-2 flex items-center gap-2 border p-2 font-bold ${paper ? "border-sheet-ink" : "bg-primary text-primary-foreground"}`}><Flag size={18} />Mål · efter ruta 24
      {game?.horses.map((horses, p) => <span key={p} className="ml-2 text-sm">{["A", "B", "C"][p]}: {horses.filter(pos => pos === RACE_GOAL).length}/3</span>)}
    </div>
  </div>;
}