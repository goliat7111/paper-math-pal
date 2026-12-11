import { describe, expect, it } from "vitest";
import { excludedBy, QUESTION_ROWS, SECRET_NUMBERS } from "./vilket-tal";

describe("Vilket tal tänker jag på?", () => {
  it("har talen 1–100 och tio frågerader", () => {
    expect(SECRET_NUMBERS[0]).toBe(1);
    expect(SECRET_NUMBERS).toHaveLength(100);
    expect(SECRET_NUMBERS[99]).toBe(100);
    expect(QUESTION_ROWS).toHaveLength(10);
  });
  it("räknar hur många tal en fråga utesluter", () => {
    const by5 = (n: number) => n % 5 === 0;
    expect(excludedBy(SECRET_NUMBERS, by5, false)).toHaveLength(20);
    expect(excludedBy(SECRET_NUMBERS, by5, true)).toHaveLength(80);
    expect(excludedBy(SECRET_NUMBERS, (n) => n > 50, true)).toHaveLength(50);
  });
  it("frågor i följd utesluter bara bland talen som är kvar", () => {
    const left = SECRET_NUMBERS.filter((n) => n > 50);
    expect(excludedBy(left, (n) => n % 5 === 0, true)).toHaveLength(40);
  });
});
