export const TWENTY_ONE_TARGET = 21;

export type Player = 1 | 2;
export type Step = 1 | 2 | 3;

export type TwentyOneMove = {
  player: Player;
  step: Step;
  from: number;
  to: number;
};

export type TwentyOneGame = {
  total: number;
  currentPlayer: Player;
  winner: Player | null;
  history: TwentyOneMove[];
};

export function newTwentyOneGame(startingPlayer: Player = 1): TwentyOneGame {
  return { total: 0, currentPlayer: startingPlayer, winner: null, history: [] };
}

/** Nära målet får bara steg som inte passerar 21 användas. */
export function allowedSteps(total: number): Step[] {
  const remaining = TWENTY_ONE_TARGET - total;
  if (remaining <= 0) return [];
  return ([1, 2, 3] as const).filter((step) => step <= remaining);
}

/** Ogiltiga drag lämnar spelet orört, så att ingen kan gå förbi 21 eller spela efter vinst. */
export function playTwentyOne(game: TwentyOneGame, step: Step): TwentyOneGame {
  if (game.winner !== null || !allowedSteps(game.total).includes(step)) return game;
  const to = game.total + step;
  const winner = to === TWENTY_ONE_TARGET ? game.currentPlayer : null;
  return {
    total: to,
    currentPlayer: winner ?? (game.currentPlayer === 1 ? 2 : 1),
    winner,
    history: [...game.history, { player: game.currentPlayer, step, from: game.total, to }],
  };
}

export function undoTwentyOne(game: TwentyOneGame): TwentyOneGame {
  const last = game.history.at(-1);
  if (!last) return game;
  return {
    total: last.from,
    currentPlayer: last.player,
    winner: null,
    history: game.history.slice(0, -1),
  };
}
