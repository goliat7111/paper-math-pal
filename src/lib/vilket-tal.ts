/** Vilket tal tänker jag på? Ja- och nej-frågor om ett hemligt tal mellan 1 och 100. */
export const SECRET_MAX = 100;
export const SECRET_NUMBERS = Array.from({ length: SECRET_MAX }, (_, i) => i + 1);
export const QUESTION_ROWS = Array.from({ length: 10 }, (_, i) => i + 1);

export const QUESTION_IDEAS = [
  "Är talet delbart med 2, 3, 5 eller 10?",
  "Är talet större än 50?",
  "Är talet udda?",
  "Är talet ensiffrigt?",
  "Finns talet i 4:ans tabell?",
  "Är siffersumman större än 9?",
  "Slutar talet på 0 eller 5?",
] as const;

/** Talen som kan strykas efter en fråga: de som inte stämmer med svaret. */
export function excludedBy(
  numbers: readonly number[],
  question: (n: number) => boolean,
  answerYes: boolean,
): number[] {
  return numbers.filter((n) => question(n) !== answerYes);
}
