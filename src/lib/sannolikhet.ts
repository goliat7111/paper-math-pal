/** Sannolikhet: frågor om tärningar, kort, kulor, lyckohjul, mynt och lappar med svar i bråkform. */
import { seededRandom } from "./produktjakten";

export const PROBABILITY_LEVELS = [1, 2, 3] as const;
export type ProbabilityLevel = (typeof PROBABILITY_LEVELS)[number];
export const QUESTIONS_PER_SHEET = 10;

export type Fraction = [number, number];
export type ProbabilityQuestion = {
  text: string;
  /** Gynnsamma utfall och möjliga utfall. */
  favourable: number;
  total: number;
  answer: Fraction;
  /** Fyra svarsalternativ på nivå 1 och 2, null när eleven skriver svaret själv. */
  options: Fraction[] | null;
};

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
export function reduce(n: number, d: number): Fraction {
  const g = gcd(n, d);
  return [n / g, d / g];
}
const same = (p: Fraction, q: Fraction) => p[0] * q[1] === q[0] * p[1];

/** Antal sätt av 36 som två tärningar kan ge en summa som uppfyller villkoret. */
export function twoDiceCount(test: (a: number, b: number) => boolean): number {
  let count = 0;
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (test(a, b)) count++;
  return count;
}

type Rand = () => number;
type Base = { text: string; favourable: number; total: number };
const int = (r: Rand, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: Rand, items: readonly T[]): T => items[Math.floor(r() * items.length)] as T;
function shuffle<T>(r: Rand, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}

const ASK = "Hur stor är sannolikheten att";
const die = (what: string, favourable: number): Base => ({ text: `Du slår en vanlig tärning. ${ASK} få ${what}?`, favourable, total: 6 });
const card = (what: string, favourable: number): Base => ({ text: `Du drar ett kort ur en kortlek med 52 kort. ${ASK} få ${what}?`, favourable, total: 52 });
const slip = (what: string, favourable: number): Base => ({ text: `Lappar med talen 1–20 ligger i en burk. Du drar en lapp. ${ASK} talet är ${what}?`, favourable, total: 20 });
const coins = (what: string, favourable: number): Base => ({ text: `Du singlar två mynt. ${ASK} ${what}?`, favourable, total: 4 });
const dice = (what: string, test: (a: number, b: number) => boolean): Base => ({ text: `Du slår två tärningar. ${ASK} ${what}?`, favourable: twoDiceCount(test), total: 36 });

function marbles(r: Rand, hard: boolean): Base {
  const red = int(r, 1, 6), blue = int(r, 1, 6), yellow = int(r, 1, 6);
  const total = red + blue + yellow;
  const bag = `I en påse ligger ${red} röda, ${blue} blå och ${yellow} gula kulor. Du tar en kula utan att titta. ${ASK} kulan är`;
  if (!hard) {
    const [name, count] = pick(r, [["röd", red], ["blå", blue], ["gul", yellow]] as const);
    return { text: `${bag} ${name}?`, favourable: count, total };
  }
  return pick(r, [
    { text: `${bag} röd eller gul?`, favourable: red + yellow, total },
    { text: `${bag} blå eller gul?`, favourable: blue + yellow, total },
    { text: `${bag} något annat än blå?`, favourable: red + yellow, total },
    { text: `${bag} något annat än röd?`, favourable: blue + yellow, total },
  ]);
}
function wheel(r: Rand): Base {
  const total = pick(r, [5, 8, 10, 12]);
  const win = int(r, 1, total - 2);
  return { text: `Ett lyckohjul har ${total} lika stora fält. ${win} av dem ger vinst. ${ASK} du vinner?`, favourable: win, total };
}

const EASY: ((r: Rand) => Base)[] = [
  () => die("en sexa", 1),
  () => die("ett jämnt tal", 3),
  () => die("ett tal som är större än 4", 2),
  () => die("ett tal som är mindre än 3", 2),
  () => die("en etta eller en tvåa", 2),
  () => die("ett tal som är mindre än 6", 5),
  () => ({ text: `Du singlar ett mynt. ${ASK} få krona?`, favourable: 1, total: 2 }),
  () => card("ett hjärter", 13),
  () => card("ett rött kort", 26),
  () => card("ett ess", 4),
  () => card("en kung", 4),
  (r) => marbles(r, false),
  (r) => marbles(r, false),
  wheel,
  wheel,
];
const HARD: ((r: Rand) => Base)[] = [
  () => card("en kung eller en dam", 8),
  () => card("ett klätt kort (knekt, dam eller kung)", 12),
  () => card("ett svart ess", 2),
  () => card("spader ess", 1),
  () => card("ett kort som inte är klöver", 39),
  () => slip("ett primtal", 8),
  () => slip("delbart med 3", 6),
  () => slip("delbart med 4", 5),
  () => slip("större än 15", 5),
  () => slip("ensiffrigt", 9),
  () => coins("båda visar krona", 1),
  () => coins("minst ett mynt visar krona", 3),
  () => coins("mynten visar olika sidor", 2),
  () => dice("summan blir 7", (a, b) => a + b === 7),
  () => dice("båda visar en sexa", (a, b) => a === 6 && b === 6),
  () => dice("båda visar samma tal", (a, b) => a === b),
  () => dice("summan blir 10 eller mer", (a, b) => a + b >= 10),
  () => dice("summan blir 4", (a, b) => a + b === 4),
  (r) => marbles(r, true),
  (r) => marbles(r, true),
];

/** Tre felaktiga alternativ som bygger på vanliga tankefel, plus det rätta, i slumpad ordning. */
function makeOptions(base: Base, answer: Fraction, r: Rand): Fraction[] {
  const { favourable: f, total: t } = base;
  const candidates: [number, number][] = shuffle(r, [
    [t - f, t], [f, t - f], [1, t], [1, f], [f + 1, t], [f - 1, t], [f, t + f], [2 * f, t],
  ]);
  candidates.push([1, 3], [1, 4], [2, 3], [3, 4], [1, 6], [1, 5]);
  const wrong: Fraction[] = [];
  for (const [n, d] of candidates) {
    if (wrong.length === 3) break;
    if (n <= 0 || n >= d) continue;
    const frac = reduce(n, d);
    if (same(frac, answer) || wrong.some((w) => same(w, frac))) continue;
    wrong.push(frac);
  }
  return shuffle(r, [answer, ...wrong]);
}

export function makeProbabilitySheet(level: ProbabilityLevel, seed: number): ProbabilityQuestion[] {
  const r = seededRandom(seed);
  const pool = level === 1 ? EASY : level === 2 ? HARD : [...EASY, ...HARD];
  const questions: ProbabilityQuestion[] = [];
  for (const make of shuffle(r, pool)) {
    if (questions.length === QUESTIONS_PER_SHEET) break;
    const base = make(r);
    if (questions.some((q) => q.text === base.text)) continue;
    const answer = reduce(base.favourable, base.total);
    questions.push({ ...base, answer, options: level === 3 ? null : makeOptions(base, answer, r) });
  }
  return questions;
}
