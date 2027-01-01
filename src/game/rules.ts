import type { Tile } from "./types.ts";

export function canAppend(chain: Tile[], tile: Tile): boolean {
  if (chain.some((used) => used.id === tile.id)) return false;

  const last = chain.at(-1);
  return last === undefined || last.right === tile.left;
}

export function isValidChain(ids: number[], tiles: Tile[]): boolean {
  const chain: Tile[] = [];

  for (const id of ids) {
    const tile = tiles.find((candidate) => candidate.id === id);
    if (!tile || !canAppend(chain, tile)) return false;
    chain.push(tile);
  }

  return true;
}
