import { Link } from "@tanstack/react-router";
import { Anchor, Box, CircleHelp, Cog, Dice5, Dices, Flag, Grid2X2, Layers, Link2, PieChart, Search, Sparkles, Target, Trophy } from "lucide-react";

export function GamePicker() {
  const games = [
    {
      id: "battleship",
      to: "/sanka-skepp",
      label: "Sänka skepp",
      icon: Anchor,
      color: "bg-blue-700 hover:bg-blue-800",
    },
    {
      id: "bingo",
      to: "/mattebingo",
      label: "Mattebingo",
      icon: Grid2X2,
      color: "bg-violet-700 hover:bg-violet-800",
    },
    {
      id: "word-search",
      to: "/ordgomma",
      label: "Ordgömma",
      icon: Search,
      color: "bg-amber-700 hover:bg-amber-800",
    },
    {
      id: "sudoku",
      to: "/sudoku",
      label: "Sudoku",
      icon: Grid2X2,
      color: "bg-red-700 hover:bg-red-800",
    },
    {
      id: "narmast-x",
      to: "/narmast-x",
      label: "Närmast X",
      icon: Dices,
      color: "bg-teal-700 hover:bg-teal-800",
    },
    {
      id: "produktjakten",
      to: "/produktjakten",
      label: "Produktjakten - 4-i-rad",
      icon: Target,
      color: "bg-indigo-700 hover:bg-indigo-800",
    },
    {
      id: "stang-ladan",
      to: "/stang-ladan",
      label: "Stäng lådan",
      icon: Box,
      color: "bg-cyan-700 hover:bg-cyan-800",
    },
    {
      id: "gor-en-hel",
      to: "/gor-en-hel",
      label: "Gör en hel",
      icon: PieChart,
      color: "bg-lime-700 hover:bg-lime-800",
    },
    {
      id: "para-ihop",
      to: "/para-ihop",
      label: "Para ihop",
      icon: Layers,
      color: "bg-primary hover:bg-primary/90",
    },
    {
      id: "vem-tacker-mest",
      to: "/vem-tacker-mest",
      label: "Vem täcker mest?",
      icon: Grid2X2,
      color: "bg-primary hover:bg-primary/90",
    },
    {
      id: "funktionsmaskinen",
      to: "/funktionsmaskinen",
      label: "Funktionsmaskinen",
      icon: Cog,
      color: "bg-primary hover:bg-primary/90",
    },
    {
      id: "vilket-tal",
      to: "/vilket-tal",
      label: "Vilket tal tänker jag på?",
      icon: CircleHelp,
      color: "bg-primary hover:bg-primary/90",
    },
    {
      id: "sannolikhet",
      to: "/sannolikhet",
      label: "Sannolikhet",
      icon: Dice5,
      color: "bg-primary hover:bg-primary/90",
    },
    {
      id: "forst-till-21",
      to: "/forst-till-21",
      label: "Först till 21",
      icon: Trophy,
      color: "bg-primary hover:bg-primary/90",
    },
    {
      id: "multiplikationsspel",
      to: "/multiplikationsspel",
      label: "Multiplikationsspel",
      icon: Link2,
      color: "bg-primary hover:bg-primary/90",
    },
    {
      id: "algebrakapplopning",
      to: "/algebrakapplopning",
      label: "Algebrakapplöpning",
      icon: Flag,
      color: "bg-primary hover:bg-primary/90",
    },
  ] as const;
  const plingPlongGames = [
    {
      id: "pling-plong-math",
      to: "/pling-plong",
      search: { mode: "math" as const },
      label: "PLING-PLONG matematik",
      icon: Sparkles,
      color: "bg-pink-700 hover:bg-pink-800",
    },
    {
      id: "pling-plong-subjects",
      to: "/pling-plong",
      search: { mode: "subjects" as const },
      label: "PLING-PLONG ämnen",
      icon: Sparkles,
      color: "bg-fuchsia-700 hover:bg-fuchsia-800",
    },
  ] as const;
  return (
    <nav
      aria-label="Välj mattespel"
      className="no-print rounded-xl border border-border bg-muted/40 p-4"
    >
      <h2 className="mb-3 text-base font-semibold text-foreground">Välj spel</h2>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-3">
          {games.map((game) => {
            const Icon = game.icon;
            return (
              <Link
                key={game.id}
                to={game.to}
                className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${game.color}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {game.label}
              </Link>
            );
          })}
        </div>
        <div
          aria-label="PLING-PLONG-spel"
          className="flex flex-wrap gap-3 border-t border-border pt-3"
        >
          {plingPlongGames.map((game) => {
            const Icon = game.icon;
            return (
              <Link
                key={game.id}
                to={game.to}
                search={game.search}
                className={`inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground ${game.color}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {game.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
