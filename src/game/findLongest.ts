import type { Tile } from "./types.ts";

// Exact search, adapted from the "brute" strategy of the original solver.
export function findLongest(tiles: Tile[]): Tile[] {
  const used = new Set<number>();
  const path: Tile[] = [];
  let best: Tile[] = [];

  function take(tile: Tile): void {
    used.add(tile.id);
    path.push(tile);

    // Copy: path keeps changing while the search goes on.
    if (path.length > best.length) best = [...path];

    for (const next of tiles) {
      if (next.left === tile.right && !used.has(next.id)) take(next);
    }

    path.pop();
    used.delete(tile.id);
  }

  for (const tile of tiles) take(tile);

  return best;
}
