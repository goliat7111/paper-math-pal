/** Funktionsmaskinen: ett tal går in, maskinen följer en regel och ett nytt tal kommer ut. */
import { seededRandom } from "./produktjakten";

export const STAGES = ["1-3", "4-6", "7-9"] as const;
export type Stage = (typeof STAGES)[number];

/** forward = räkna ut det som kommer ut, backward = räkna ut det som gick in, rule = hitta regeln. */
export const TASK_TYPES = ["forward", "backward", "rule"] as const;
export type TaskType = (typeof TASK_TYPES)[number];

export const ROWS_PER_MACHINE = 5;
export const MACHINES_PER_SHEET = 6;
/** Så många färdiga par visas när eleven ska hitta regeln. */
export const GIVEN_PAIRS = 3;

export type RuleKind =
  | "add" // x + a
  | "sub" // x − a
  | "mul" // a · x
  | "div" // x / a
  | "mulAdd" // a · x + b
  | "mulSub" // a · x − b
  | "paren" // a · (x + b)
  | "divAdd" // x / a + b
  | "square"; // x² + b

export type Rule = { kind: RuleKind; a: number; b: number };
export type Machine = { type: TaskType; rule: Rule; inputs: number[]; outputs: number[] };

const MINUS = "\u2212";
const DOT = "\u00b7";

export function formatNumber(n: number): string {
  return n < 0 ? `${MINUS}${Math.abs(n)}` : String(n);
}

export function applyRule(rule: Rule, x: number): number {
  const { a, b } = rule;
  switch (rule.kind) {
    case "add": return x + a;
    case "sub": return x - a;
    case "mul": return a * x;
    case "div": return x / a;
    case "mulAdd": return a * x + b;
    case "mulSub": return a * x - b;
    case "paren": return a * (x + b);
    case "divAdd": return x / a + b;
    case "square": return x * x + b;
  }
}

const signed = (n: number) => (n < 0 ? `${MINUS} ${Math.abs(n)}` : `+ ${n}`);

/** Stegen som står på maskinen i årskurs 1–6, t.ex. ["· 3", "+ 2"]. */
export function ruleSteps(rule: Rule, stage: Stage): string[] {
  const { a, b } = rule;
  switch (rule.kind) {
    case "add": return [`+ ${a}`];
    case "sub": return [`${MINUS} ${a}`];
    case "mul": return [stage === "1-3" && a === 2 ? "dubbelt" : `${DOT} ${a}`];
    case "div": return [stage === "1-3" && a === 2 ? "hälften" : `/ ${a}`];
    case "mulAdd": return [`${DOT} ${a}`, `+ ${b}`];
    case "mulSub": return [`${DOT} ${a}`, `${MINUS} ${b}`];
    case "paren": return [signed(b), `${DOT} ${a}`];
    case "divAdd": return [`/ ${a}`, signed(b)];
    case "square": return b === 0 ? ["upphöjt till 2"] : ["upphöjt till 2", signed(b)];
  }
}

/** Regeln som formel för årskurs 7–9, t.ex. "y = 3x − 2". */
export function ruleFormula(rule: Rule): string {
  const { a, b } = rule;
  const kx = a === 1 ? "x" : a === -1 ? `${MINUS}x` : `${formatNumber(a)}x`;
  const tail = b === 0 ? "" : ` ${signed(b)}`;
  switch (rule.kind) {
    case "add": return `y = x + ${a}`;
    case "sub": return `y = x ${MINUS} ${a}`;
    case "mul": return `y = ${kx}`;
    case "div": return `y = x/${a}`;
    case "mulAdd": return `y = ${kx}${tail}`;
    case "mulSub": return `y = ${kx} ${MINUS} ${b}`;
    case "paren": return `y = ${formatNumber(a)}(x ${signed(b)})`;
    case "divAdd": return `y = x/${a}${tail}`;
    case "square": return `y = x²${tail}`;
  }
}

/** Texten som visas på maskinen: steg med pilar i 1–6, formel i 7–9. */
export function ruleLabel(rule: Rule, stage: Stage): string {
  return stage === "7-9" ? ruleFormula(rule) : ruleSteps(rule, stage).join(", sedan ");
}

type Rand = () => number;
const int = (r: Rand, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const pick = <T,>(r: Rand, items: readonly T[]): T => items[Math.floor(r() * items.length)] as T;
const range = (lo: number, hi: number, step = 1) => {
  const out: number[] = [];
  for (let n = lo; n <= hi; n += step) out.push(n);
  return out;
};
function sample(r: Rand, pool: number[], count: number): number[] {
  const rest = [...pool];
  const out: number[] = [];
  while (out.length < count && rest.length > 0) out.push(...rest.splice(Math.floor(r() * rest.length), 1));
  return out;
}

/** En regel och de tal som får stoppas in, anpassat till stadiet. */
function makeRule(stage: Stage, type: TaskType, r: Rand): { rule: Rule; pool: number[] } {
  if (stage === "1-3") {
    const kind = pick(r, ["add", "add", "sub", "sub", "double", "half", "mul"] as const);
    if (kind === "add") { const a = int(r, 1, 10); return { rule: { kind, a, b: 0 }, pool: range(0, 20) }; }
    if (kind === "sub") { const a = int(r, 1, 10); return { rule: { kind, a, b: 0 }, pool: range(a, 20) }; }
    if (kind === "double") return { rule: { kind: "mul", a: 2, b: 0 }, pool: range(1, 12) };
    if (kind === "half") return { rule: { kind: "div", a: 2, b: 0 }, pool: range(2, 24, 2) };
    return { rule: { kind: "mul", a: pick(r, [5, 10]), b: 0 }, pool: range(0, 10) };
  }
  if (stage === "4-6") {
    const kind = pick(r, ["add", "sub", "mul", "div", "mulAdd", "mulAdd", "mulSub"] as const);
    if (kind === "add") { const a = int(r, 11, 99); return { rule: { kind, a, b: 0 }, pool: range(5, 150) }; }
    if (kind === "sub") { const a = int(r, 11, 60); return { rule: { kind, a, b: 0 }, pool: range(a, a + 120) }; }
    if (kind === "mul") { const a = int(r, 3, 12); return { rule: { kind, a, b: 0 }, pool: range(0, 12) }; }
    if (kind === "div") { const a = int(r, 3, 10); return { rule: { kind, a, b: 0 }, pool: range(a, a * 12, a) }; }
    const a = int(r, 2, 9);
    if (kind === "mulAdd") return { rule: { kind, a, b: int(r, 1, 10) }, pool: range(0, 10) };
    return { rule: { kind, a, b: int(r, 1, a) }, pool: range(1, 10) };
  }
  const kinds = ["mulAdd", "mulAdd", "mulSub", "negative", "paren", "divAdd", "square"] as const;
  // Baklänges genom x² ger två möjliga svar, så den regeln används inte där.
  const kind = pick(r, type === "backward" ? kinds.filter((k) => k !== "square") : kinds);
  if (kind === "mulAdd") return { rule: { kind, a: int(r, 2, 9), b: int(r, 1, 12) }, pool: range(-5, 10) };
  if (kind === "mulSub") return { rule: { kind, a: int(r, 2, 9), b: int(r, 1, 12) }, pool: range(-5, 10) };
  if (kind === "negative") return { rule: { kind: "mulAdd", a: -int(r, 1, 6), b: int(r, 1, 20) }, pool: range(-5, 10) };
  if (kind === "paren") return { rule: { kind, a: int(r, 2, 6), b: pick(r, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) }, pool: range(-5, 10) };
  if (kind === "divAdd") {
    const a = int(r, 2, 5);
    return { rule: { kind, a, b: pick(r, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]) }, pool: range(-4 * a, 10 * a, a) };
  }
  return { rule: { kind: "square", a: 1, b: pick(r, [0, 0, 1, 2, 3, 5, -1, -2, -4]) }, pool: range(-6, 10) };
}

export function makeMachine(stage: Stage, type: TaskType, r: Rand): Machine {
  const { rule, pool } = makeRule(stage, type, r);
  let inputs = sample(r, pool, ROWS_PER_MACHINE);
  if (type === "rule") {
    // De färdiga paren står i storleksordning så att mönstret går att upptäcka.
    inputs = [
      ...inputs.slice(0, GIVEN_PAIRS).sort((x, y) => x - y),
      ...inputs.slice(GIVEN_PAIRS),
    ];
  }
  return { type, rule, inputs, outputs: inputs.map((x) => applyRule(rule, x)) };
}

/** Ett helt blad. Vid blandat fördelas de tre uppgiftstyperna jämnt och i slumpad ordning. */
export function makeSheet(
  stage: Stage,
  type: TaskType | "mixed",
  count: number,
  seed: number,
): Machine[] {
  const r = seededRandom(seed);
  const types: TaskType[] =
    type === "mixed"
      ? Array.from({ length: count }, (_, i) => TASK_TYPES[i % TASK_TYPES.length] as TaskType)
      : Array.from({ length: count }, () => type);
  const machines: Machine[] = [];
  for (const t of types) {
    let machine = makeMachine(stage, t, r);
    // Undvik samma regel två gånger på bladet.
    for (let tries = 0; tries < 20 && machines.some((m) => sameRule(m.rule, machine.rule)); tries++) {
      machine = makeMachine(stage, t, r);
    }
    machines.push(machine);
  }
  return machines;
}

const sameRule = (p: Rule, q: Rule) => p.kind === q.kind && p.a === q.a && p.b === q.b;

/** Vilka rutor eleven ska fylla i: true = tom på elevbladet. */
export function blanks(machine: Machine): { input: boolean; output: boolean }[] {
  return machine.inputs.map((_, i) => ({
    input: machine.type === "backward",
    output: machine.type === "forward" || (machine.type === "rule" && i >= GIVEN_PAIRS),
  }));
}
