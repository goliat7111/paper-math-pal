import { describe, expect, it } from "vitest";
import {
  allowedSteps,
  newTwentyOneGame,
  playTwentyOne,
  undoTwentyOne,
  type Step,
} from "./forst-till-21";

describe("Först till 21", () => {
  it("låter spelarna turas om att lägga till 1, 2 eller 3", () => {
    const start = newTwentyOneGame();
    const afterOne = playTwentyOne(start, 1);
    const afterThree = playTwentyOne(afterOne, 3);

    expect(afterOne.total).toBe(1);
    expect(afterOne.currentPlayer).toBe(2);
    expect(afterThree.total).toBe(4);
    expect(afterThree.currentPlayer).toBe(1);
    expect(playTwentyOne(start, 4 as Step)).toEqual(start);
  });

  it("tillåter bara steg som inte passerar 21", () => {
    const atTwenty = { ...newTwentyOneGame(), total: 20 };
    const atNineteen = { ...newTwentyOneGame(), total: 19 };

    expect(allowedSteps(20)).toEqual([1]);
    expect(allowedSteps(19)).toEqual([1, 2]);
    expect(playTwentyOne(atTwenty, 2)).toEqual(atTwenty);
    expect(playTwentyOne(atNineteen, 3)).toEqual(atNineteen);
  });

  it("ger vinst till spelaren som når exakt 21 och stoppar fler drag", () => {
    const game = { ...newTwentyOneGame(), total: 20, currentPlayer: 2 as const };
    const won = playTwentyOne(game, 1);

    expect(won.total).toBe(21);
    expect(won.winner).toBe(2);
    expect(playTwentyOne(won, 1)).toEqual(won);
  });

  it("ångrar sista draget och ger tillbaka turen till rätt spelare", () => {
    const played = playTwentyOne(playTwentyOne(newTwentyOneGame(), 2), 1);
    const undone = undoTwentyOne(played);

    expect(undone.total).toBe(2);
    expect(undone.currentPlayer).toBe(2);
    expect(undone.history).toHaveLength(1);
  });
});
