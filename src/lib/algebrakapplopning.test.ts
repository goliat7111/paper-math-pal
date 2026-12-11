import { describe, expect, it } from "vitest";
import { expressionAt, moveHorse, newRace, RACE_GOAL, raceSteps } from "./algebrakapplopning";
describe("Algebrakapplöpning", () => {
  it("ger tre hästar till var och en av 2–3 spelare", () => {
    expect(newRace(2).horses).toEqual([[0, 0, 0], [0, 0, 0]]);
    expect(newRace(3).horses).toEqual([[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
  });
  it("startar med r + g och växlar tur efter en vald häst", () => {
    expect(raceSteps(0, [3, 4])).toBe(7);
    expect(moveHorse(newRace(), 1, [3, 4])).toMatchObject({ turn: 1, horses: [[0, 7, 0], [0, 0, 0]] });
  });
  it("räknar potenser och parenteser före övriga räknesätt", () => {
    expect(expressionAt(6).label).toBe("(r − g)²");
    expect(raceSteps(6, [2, 5])).toBe(9);
    expect(raceSteps(15, [3, 4])).toBe(-10);
  });
  it("flyttar bakåt men aldrig före start", () => {
    const game = { ...newRace(), horses: [[24, 0, 0], [0, 0, 0]] };
    expect(moveHorse(game, 0, [6, 1]).horses[0]).toEqual([18, 0, 0]);
    expect(moveHorse({ ...game, horses: [[9, 0, 0], [0, 0, 0]] }, 0, [1, 1]).horses[0]).toEqual([8, 0, 0]);
  });
  it("noll skickar hästen till start", () => {
    expect(moveHorse({ ...newRace(), horses: [[6, 0, 0], [0, 0, 0]] }, 0, [4, 4]).horses[0]).toEqual([0, 0, 0]);
  });
  it("tillåter att passera mål och kräver alla tre hästar för vinst", () => {
    const game = { ...newRace(), horses: [[19, RACE_GOAL, RACE_GOAL], [0, 0, 0]] };
    expect(moveHorse(game, 0, [6, 1])).toMatchObject({ winner: 0, horses: [[RACE_GOAL, RACE_GOAL, RACE_GOAL], [0, 0, 0]] });
    expect(moveHorse({ ...game, horses: [[19, 0, RACE_GOAL], [0, 0, 0]] }, 0, [6, 1]).winner).toBeNull();
  });
  it("stoppar felaktiga tärningar och hästar som redan är i mål", () => {
    const game = newRace();
    expect(moveHorse(game, 0, [7, 1])).toBe(game);
    const finished = { ...game, horses: [[RACE_GOAL, 0, 0], [0, 0, 0]] };
    expect(moveHorse(finished, 0, [1, 1])).toBe(finished);
  });
});