export const EXPRESSIONS = [
  { label: "r + g", value: (r: number, g: number) => r + g },
  { label: "2r + g", value: (r: number, g: number) => 2 * r + g },
  { label: "3r − g", value: (r: number, g: number) => 3 * r - g },
  { label: "4r − 2g", value: (r: number, g: number) => 4 * r - 2 * g },
  { label: "r + 2g", value: (r: number, g: number) => r + 2 * g },
  { label: "(r − g)²", value: (r: number, g: number) => (r - g) ** 2 },
  { label: "r + g²", value: (r: number, g: number) => r + g ** 2 },
  { label: "g + 3", value: (_r: number, g: number) => g + 3 },
  { label: "r − 2", value: (r: number) => r - 2 },
  { label: "g − r", value: (r: number, g: number) => g - r },
  { label: "3g − r", value: (r: number, g: number) => 3 * g - r },
  { label: "r² − g²", value: (r: number, g: number) => r ** 2 - g ** 2 },
  { label: "g² − r²", value: (r: number, g: number) => g ** 2 - r ** 2 },
  { label: "1 − r + g", value: (r: number, g: number) => 1 - r + g },
  { label: "2r − g²", value: (r: number, g: number) => 2 * r - g ** 2 },
  { label: "2(r + 1)", value: (r: number) => 2 * (r + 1) },
  { label: "1 + r²", value: (r: number) => 1 + r ** 2 },
  { label: "6 − (r − g)", value: (r: number, g: number) => 6 - (r - g) },
  { label: "1 + r", value: (r: number) => 1 + r },
  { label: "6 − r", value: (r: number) => 6 - r },
  { label: "5 − g", value: (_r: number, g: number) => 5 - g },
  { label: "6 − r − g", value: (r: number, g: number) => 6 - r - g },
  { label: "−g", value: (_r: number, g: number) => -g },
  { label: "−r", value: (r: number) => -r },
] as const;
export const RACE_GOAL = EXPRESSIONS.length + 1;
export type Dice = readonly [number, number];
export interface RaceGame { players: number; turn: number; horses: number[][]; winner: number | null }
export function newRace(players = 2): RaceGame {
  return { players, turn: 0, horses: Array.from({ length: players }, () => [0, 0, 0]), winner: null };
}
export function expressionAt(position: number) { return EXPRESSIONS[Math.max(0, position - 1)] ?? EXPRESSIONS[0]; }
export function raceSteps(position: number, dice: Dice) { return Math.round(expressionAt(position).value(...dice)); }
export function moveHorse(game: RaceGame, horse: number, dice: Dice): RaceGame {
  const position = game.horses[game.turn]?.[horse];
  if (game.winner !== null || position === undefined || position >= RACE_GOAL || dice.some(d => !Number.isInteger(d) || d < 1 || d > 6)) return game;
  const steps = raceSteps(position, dice);
  const next = steps === 0 ? 0 : Math.min(RACE_GOAL, Math.max(0, position + steps));
  const horses = game.horses.map((row, player) => row.map((p, index) => player === game.turn && index === horse ? next : p));
  const winner = horses[game.turn]?.every(p => p === RACE_GOAL) ? game.turn : null;
  return { ...game, horses, winner, turn: winner === null ? (game.turn + 1) % game.players : game.turn };
}
export const RACE_RULES = [
  "Spela 2–3 spelare eller lag. Varje spelare har tre hästar i startområdet.",
  "Slå en röd och en grön tärning. r är den röda tärningen och g den gröna.",
  "Välj en egen häst. Från start används r + g, annars uttrycket i hästens ruta. Räkna ut värdet och flytta så många steg.",
  "Negativt värde: gå bakåt, som längst till start. Avrunda vid behov till närmaste heltal.",
  "Värdet 0: hästen går tillbaka till start och kan starta igen nästa gång det är din tur.",
  "Turen går vidare efter ett drag. Det räcker att passera mållinjen. Först med alla tre hästar i mål vinner!",
];