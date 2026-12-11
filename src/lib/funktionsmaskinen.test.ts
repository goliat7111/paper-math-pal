import { describe, expect, it } from "vitest";
import {
  applyRule,
  blanks,
  generateFunctionSuggestions,
  makeSheet,
  parseCustomRules,
  ruleFormula,
  ruleLabel,
  ROWS_PER_MACHINE,
  STAGES,
  TASK_TYPES,
} from "./funktionsmaskinen";

describe("Funktionsmaskinen", () => {
  it("räknar enligt regeln", () => {
    expect(applyRule({ kind: "mulAdd", a: 2, b: 1 }, 3)).toBe(7);
    expect(applyRule({ kind: "sub", a: 4, b: 0 }, 10)).toBe(6);
    expect(applyRule({ kind: "paren", a: 3, b: -2 }, 5)).toBe(9);
    expect(applyRule({ kind: "square", a: 1, b: -1 }, -4)).toBe(15);
  });

  it("skriver regeln efter stadium", () => {
    expect(ruleLabel({ kind: "mul", a: 2, b: 0 }, "1-3")).toBe("dubbelt");
    expect(ruleLabel({ kind: "div", a: 2, b: 0 }, "1-3")).toBe("hälften");
    expect(ruleLabel({ kind: "mulAdd", a: 3, b: 2 }, "4-6")).toBe("· 3, sedan + 2");
    expect(ruleFormula({ kind: "mulAdd", a: -1, b: 5 })).toBe("y = −x + 5");
    expect(ruleFormula({ kind: "mulSub", a: 3, b: 2 })).toBe("y = 3x − 2");
    expect(ruleFormula({ kind: "paren", a: 2, b: -3 })).toBe("y = 2(x − 3)");
  });

  it("ger hela tal, olika intal och facit som stämmer med regeln på alla stadier", () => {
    for (const stage of STAGES) for (let seed = 1; seed <= 300; seed++) {
      const sheet = makeSheet(stage, "mixed", 6, seed);
      expect(sheet.map((m) => m.type).sort()).toEqual([...TASK_TYPES, ...TASK_TYPES].sort());
      for (const m of sheet) {
        expect(m.inputs).toHaveLength(ROWS_PER_MACHINE);
        expect(new Set(m.inputs).size).toBe(ROWS_PER_MACHINE);
        m.inputs.forEach((x, i) => {
          expect(Number.isInteger(m.outputs[i])).toBe(true);
          expect(m.outputs[i]).toBe(applyRule(m.rule, x));
          if (stage !== "7-9") { expect(x).toBeGreaterThanOrEqual(0); expect(m.outputs[i]).toBeGreaterThanOrEqual(0); }
        });
        if (stage === "1-3") expect(Math.max(...m.inputs, ...m.outputs)).toBeLessThanOrEqual(100);
        if (m.type === "backward") expect(m.rule.kind).not.toBe("square");
      }
    }
  });

  it("lämnar rätt rutor tomma för varje uppgiftstyp", () => {
    const [f] = makeSheet("4-6", "forward", 1, 7);
    const [b] = makeSheet("4-6", "backward", 1, 7);
    const [r] = makeSheet("4-6", "rule", 1, 7);
    expect(blanks(f!).every((c) => !c.input && c.output)).toBe(true);
    expect(blanks(b!).every((c) => c.input && !c.output)).toBe(true);
    expect(blanks(r!).map((c) => c.output)).toEqual([false, false, false, true, true]);
  });

  it("samma frö ger samma blad", () => {
    expect(makeSheet("7-9", "mixed", 6, 42)).toEqual(makeSheet("7-9", "mixed", 6, 42));
  });

  it("tolkar egna funktioner och använder dem oavsett stadium", () => {
    const parsed = parseCustomRules("y = 2x + 3\nf(x) = -2x + 1\ny = 3x - 2", true);
    expect(parsed.errors).toEqual([]);
    expect(parsed.rules).toEqual([
      { kind: "mulAdd", a: 2, b: 3 },
      { kind: "mulAdd", a: -2, b: 1 },
      { kind: "mulSub", a: 3, b: 2 },
    ]);

    const machines = makeSheet("1-3", "forward", 3, 5, parsed.rules);
    expect(machines.map((machine) => machine.rule)).toEqual(parsed.rules);
    for (const machine of machines) {
      expect(new Set(machine.inputs).size).toBe(ROWS_PER_MACHINE);
      machine.inputs.forEach((input, index) => {
        expect(machine.outputs[index]).toBe(applyRule(machine.rule, input));
      });
    }
  });

  it("rapporterar egna funktioner som inte stöds", () => {
    const parsed = parseCustomRules("y = 2x + 3\nx/0\nx/2\n2(x + 1)\nz + 4\nx²");
    expect(parsed.rules).toEqual([{ kind: "mulAdd", a: 2, b: 3 }]);
    expect(parsed.errors).toHaveLength(5);
  });

  it("kräver att negativa k-värden aktiveras", () => {
    const formula = "y = -2x + 3";
    expect(parseCustomRules(formula).rules).toEqual([]);
    expect(parseCustomRules(formula).errors).toHaveLength(1);
    expect(parseCustomRules(formula, true)).toEqual({
      rules: [{ kind: "mulAdd", a: -2, b: 3 }],
      errors: [],
    });
    expect(parseCustomRules("y = 3x - 4").errors).toEqual([]);
  });

  it("skapar fem giltiga linjära förslag kopplade till varje stadium", () => {
    for (const stage of STAGES) {
      const suggestions = generateFunctionSuggestions(stage, 123);
      const parsed = parseCustomRules(suggestions.join("\n"));

      expect(suggestions).toHaveLength(5);
      expect(new Set(suggestions).size).toBe(5);
      expect(parsed.errors).toEqual([]);
      expect(parsed.rules).toHaveLength(5);
      if (stage === "1-3") {
        expect(new Set(parsed.rules.map((rule) => rule.kind))).toEqual(
          new Set(["add", "mul", "sub"]),
        );
      }
      if (stage === "4-6") {
        expect(parsed.rules[0]).toEqual({ kind: "mulAdd", a: 3, b: 4 });
      }
      if (stage === "7-9") {
        expect(parsed.rules.slice(0, 3)).toEqual([
          { kind: "mulAdd", a: 8, b: 5 },
          { kind: "mulSub", a: 6, b: 13 },
          { kind: "mulSub", a: 9, b: 7 },
        ]);
      }

      const withNegativeK = generateFunctionSuggestions(stage, 123, true);
      const parsedWithNegativeK = parseCustomRules(withNegativeK.join("\n"), true);
      expect(parsedWithNegativeK.errors).toEqual([]);
      expect(parsedWithNegativeK.rules.some((rule) => rule.a < 0)).toBe(true);
    }
  });
});
