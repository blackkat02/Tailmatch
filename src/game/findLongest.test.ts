import { describe, expect, it } from "vitest";
import { findLongest } from "./findLongest.ts";
import { isValidChain } from "./rules.ts";
import type { Tile } from "./types.ts";

function makeTiles(...pairs: [left: number, right: number][]): Tile[] {
  return pairs.map(([left, right], index) => ({ id: index + 1, left, right }));
}

const cases: { name: string; tiles: Tile[]; length: number }[] = [
  { name: "empty input", tiles: [], length: 0 },
  { name: "single tile", tiles: makeTiles([1, 2]), length: 1 },
  { name: "no links", tiles: makeTiles([1, 2], [3, 4], [5, 6]), length: 1 },
  // Going 1-2-3 first is a dead end; the best is 1-2-4-2-3.
  { name: "fork where the greedy choice is wrong", tiles: makeTiles([1, 2], [2, 3], [2, 4], [4, 2]), length: 4 },
  { name: "cycle", tiles: makeTiles([1, 2], [2, 3], [3, 1]), length: 3 },
  { name: "best start is not the first tile", tiles: makeTiles([2, 3], [3, 4], [1, 2]), length: 3 },
];

describe("findLongest", () => {
  it.each(cases)("$name", ({ tiles, length }) => {
    const chain = findLongest(tiles);

    expect(chain).toHaveLength(length);
    expect(isValidChain(chain.map((tile) => tile.id), tiles)).toBe(true);
  });
});
