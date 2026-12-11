export type Op = "+" | "−" | "×" | "÷";
export const ALL_OPS: Op[] = ["+", "−", "×", "÷"];
export const OP_NAMES: Record<Op, string> = {
  "+": "addition",
  "−": "subtraktion",
  "×": "multiplikation",
  "÷": "division",
};

/** Fasta exempeltärningar så att bladets exempel är detsamma på server och i webbläsare. */
export const EXAMPLE_DICE = [3, 5, 2, 6, 4, 1];

export type Example = { dice: number[]; expression: string; value: number; diff: number };

function apply(a: number, op: Op, b: number): number | null {
  if (op === "+") return a + b;
  if (op === "−") return a - b;
  if (op === "×") return a * b;
  return b !== 0 && a % b === 0 ? a / b : null;
}

/** Hittar en uträkning nära målet som använder alla tärningar en gång och bara tillåtna räknesätt.
 *  Med parenteser räknas uttrycket från vänster till höger och parenteser sätts ut där de behövs.
 *  Utan parenteser gäller räkneordningen: × och ÷ räknas före + och −.
 *  Division används bara när den går jämnt ut. */
export function findExample(
  dice: number[],
  ops: Op[],
  target: number,
  parens = true,
): Example | null {
  if (dice.length < 2 || ops.length === 0) return null;
  let best: Example | null = null;
  const used = dice.map(() => false);
  // done = summan av färdiga termer, term = den term som × och ÷ fortfarande verkar på.
  // Med parenteser är done alltid 0 och term hela värdet hittills.
  const walk = (done: number, term: number, expr: string, low: boolean, count: number) => {
    if (count === dice.length) {
      const value = done + term;
      const diff = Math.abs(value - target);
      if (value >= 0 && (!best || diff < best.diff)) best = { dice, expression: expr, value, diff };
      return;
    }
    for (let i = 0; i < dice.length; i++) {
      if (used[i]) continue;
      const d = dice[i]!;
      used[i] = true;
      if (count === 0) walk(0, d, String(d), false, 1);
      else
        for (const op of ops) {
          const strong = op === "×" || op === "÷";
          if (parens) {
            const next = apply(term, op, d);
            if (next !== null)
              walk(0, next, `${strong && low ? `(${expr})` : expr} ${op} ${d}`, !strong, count + 1);
          } else if (strong) {
            const next = apply(term, op, d);
            if (next !== null) walk(done, next, `${expr} ${op} ${d}`, false, count + 1);
          } else walk(done + term, op === "+" ? d : -d, `${expr} ${op} ${d}`, false, count + 1);
        }
      used[i] = false;
    }
  };
  walk(0, 0, "", false, 0);
  return best;
}

export function describeOps(ops: Op[]): string {
  const names = ALL_OPS.filter((o) => ops.includes(o)).map((o) => OP_NAMES[o]);
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} och ${names[names.length - 1]}`;
}
