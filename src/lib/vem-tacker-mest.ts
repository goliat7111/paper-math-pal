export const COVER_GRID_SIZE = 16;
export const COVER_GRID_SIZES = [12, 16, 20] as const;
export const COVER_ROUNDS = Array.from({ length: 10 }, (_, i) => i + 1);

export function rectangleArea(a: number, b: number): number {
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || a > 6 || b < 1 || b > 6) {
    throw new Error("Tärningarna måste visa heltal mellan 1 och 6.");
  }
  return a * b;
}
