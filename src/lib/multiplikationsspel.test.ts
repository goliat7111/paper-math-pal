import { describe, expect, it } from "vitest";
import {
  canPlayChainMove,
  isValidChainStart,
  legalChainMoves,
  newMultiplicationChainGame,
  playChainMove,
  undoChainMove,
} from "./multiplikationsspel";

describe("Faktor- och multipelkedjan", () => {
  it("börjar bara med ett jämnt tal under 50", () => {
    expect(isValidChainStart(2)).toBe(true);
    expect(isValidChainStart(48)).toBe(true);
    expect(isValidChainStart(50)).toBe(false);
    expect(isValidChainStart(13)).toBe(false);

    const start = newMultiplicationChainGame();
    expect(playChainMove(start, 50)).toEqual(start);
    expect(playChainMove(start, 48).currentPlayer).toBe(2);
  });

  it("godkänner en ledig faktor eller multipel till det senaste talet", () => {
    const start = playChainMove(newMultiplicationChainGame(), 12);

    expect(canPlayChainMove(start, 6)).toBe(true);
    expect(canPlayChainMove(start, 36)).toBe(true);
    expect(canPlayChainMove(start, 5)).toBe(false);
    expect(canPlayChainMove(start, 12)).toBe(false);
    expect(playChainMove(start, 36).last).toBe(36);
  });

  it("låter aldrig samma tal strykas två gånger", () => {
    const afterSix = playChainMove(playChainMove(newMultiplicationChainGame(), 12), 6);

    expect(playChainMove(afterSix, 12)).toEqual(afterSix);
    expect(playChainMove(afterSix, 6)).toEqual(afterSix);
  });

  it("ger vinst till motspelaren när en spelare inte har något giltigt drag", () => {
    const afterStart = playChainMove(newMultiplicationChainGame(), 48);
    const afterOne = playChainMove(afterStart, 1);
    const afterPrime = playChainMove(afterOne, 97);

    expect(afterPrime.last).toBe(97);
    expect(legalChainMoves({ ...afterPrime, winner: null, currentPlayer: 2 })).toEqual([]);
    expect(afterPrime.winner).toBe(1);
  });

  it("ångrar sista draget och ger tillbaka turen till rätt spelare", () => {
    const played = playChainMove(playChainMove(newMultiplicationChainGame(), 12), 36);
    const undone = undoChainMove(played);

    expect(undone.last).toBe(12);
    expect(undone.currentPlayer).toBe(2);
    expect(undone.history).toHaveLength(1);
  });
});
