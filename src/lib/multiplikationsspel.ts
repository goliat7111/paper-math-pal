export const CHAIN_MAX = 100;

export type ChainPlayer = 1 | 2;
export type ChainMove = { player: ChainPlayer; value: number };
export type MultiplicationChainGame = {
  last: number | null;
  currentPlayer: ChainPlayer;
  winner: ChainPlayer | null;
  history: ChainMove[];
};

export function newMultiplicationChainGame(): MultiplicationChainGame {
  return { last: null, currentPlayer: 1, winner: null, history: [] };
}

export function isValidChainStart(value: number): boolean {
  return Number.isInteger(value) && value > 0 && value < 50 && value % 2 === 0;
}

export function isFactorOrMultiple(candidate: number, last: number): boolean {
  if (!Number.isInteger(candidate) || candidate < 1 || candidate > CHAIN_MAX) return false;
  return last % candidate === 0 || candidate % last === 0;
}

export function usedChainNumbers(game: MultiplicationChainGame): Set<number> {
  return new Set(game.history.map((move) => move.value));
}

export function canPlayChainMove(game: MultiplicationChainGame, value: number): boolean {
  if (game.winner !== null || usedChainNumbers(game).has(value)) return false;
  return game.last === null ? isValidChainStart(value) : isFactorOrMultiple(value, game.last);
}

export function legalChainMoves(game: MultiplicationChainGame): number[] {
  return Array.from({ length: CHAIN_MAX }, (_, index) => index + 1)
    .filter((value) => canPlayChainMove(game, value));
}

export function playChainMove(game: MultiplicationChainGame, value: number): MultiplicationChainGame {
  if (!canPlayChainMove(game, value)) return game;
  const player = game.currentPlayer;
  const played: MultiplicationChainGame = {
    ...game,
    last: value,
    history: [...game.history, { player, value }],
  };
  const nextPlayer: ChainPlayer = player === 1 ? 2 : 1;
  const nextHasNoMove = legalChainMoves({ ...played, currentPlayer: nextPlayer }).length === 0;
  return {
    ...played,
    currentPlayer: nextHasNoMove ? player : nextPlayer,
    winner: nextHasNoMove ? player : null,
  };
}

export function undoChainMove(game: MultiplicationChainGame): MultiplicationChainGame {
  const removed = game.history.at(-1);
  if (!removed) return game;
  const history = game.history.slice(0, -1);
  return {
    last: history.at(-1)?.value ?? null,
    currentPlayer: removed.player,
    winner: null,
    history,
  };
}
