import { randomInt, type Random } from "./random.ts";
import { canAppend } from "./rules.ts";
import type { Tile } from "./types.ts";

const GAMES = 200;

function playRandomGame(tiles: Tile[], random: Random): number {
  const chain: Tile[] = [];

  while (true) {
    const moves = tiles.filter((tile) => canAppend(chain, tile));
    if (moves.length === 0) return chain.length;
    chain.push(moves[randomInt(random, 0, moves.length - 1)]);
  }
}

// Share of random games (0 to 1) that reach the best result. Lower means harder.
export function rateDifficulty(tiles: Tile[], best: number, random: Random = Math.random): number {
  let wins = 0;

  for (let game = 0; game < GAMES; game++) {
    if (playRandomGame(tiles, random) === best) wins++;
  }

  return wins / GAMES;
}
