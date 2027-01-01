import { describe, expect, it } from "vitest";
import { createRandom } from "./random.ts";
import { rateDifficulty } from "./rateDifficulty.ts";
import type { Tile } from "./types.ts";

const cycle: Tile[] = [
  { id: 1, left: 1, right: 2 },
  { id: 2, left: 2, right: 3 },
  { id: 3, left: 3, right: 1 },
];

const line: Tile[] = [
  { id: 1, left: 1, right: 2 },
  { id: 2, left: 2, right: 3 },
  { id: 3, left: 3, right: 4 },
];

describe("rateDifficulty", () => {
  it("is 1 when every game reaches the best", () => {
    expect(rateDifficulty(cycle, 3)).toBe(1);
  });

  it("is 0 when the best is out of reach", () => {
    expect(rateDifficulty(cycle, 4)).toBe(0);
  });

  it("is about 1/3 when only one of three starts works", () => {
    const share = rateDifficulty(line, 3, createRandom(1));
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.47);
  });

  it("repeats with the same seed", () => {
    expect(rateDifficulty(line, 3, createRandom(7))).toBe(rateDifficulty(line, 3, createRandom(7)));
  });
});
