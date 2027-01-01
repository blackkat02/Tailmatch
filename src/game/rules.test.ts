import { describe, expect, it } from "vitest";
import { canAppend, isValidChain } from "./rules.ts";
import type { Tile } from "./types.ts";

const a: Tile = { id: 1, left: 1, right: 2 };
const b: Tile = { id: 2, left: 2, right: 3 };
const c: Tile = { id: 3, left: 3, right: 1 };
const tiles = [a, b, c];

describe("canAppend", () => {
  it("accepts any tile for an empty chain", () => {
    expect(tiles.every((tile) => canAppend([], tile))).toBe(true);
  });

  it("accepts a matching tile", () => {
    expect(canAppend([a], b)).toBe(true);
  });

  it("rejects a tile that does not match", () => {
    expect(canAppend([a], c)).toBe(false);
  });

  it("does not flip tiles", () => {
    expect(canAppend([a], { id: 4, left: 3, right: 2 })).toBe(false);
  });

  it("rejects a used tile even when the numbers match", () => {
    expect(canAppend([a, b, c], a)).toBe(false);
  });
});

describe("isValidChain", () => {
  it("accepts a valid chain", () => {
    expect(isValidChain([1, 2, 3], tiles)).toBe(true);
  });

  it("accepts an empty chain", () => {
    expect(isValidChain([], tiles)).toBe(true);
  });

  it("rejects an unknown id", () => {
    expect(isValidChain([1, 99], tiles)).toBe(false);
  });

  it("rejects a repeated id even when the numbers match", () => {
    expect(isValidChain([1, 2, 3, 1], tiles)).toBe(false);
  });

  it("rejects a broken link", () => {
    expect(isValidChain([1, 3], tiles)).toBe(false);
  });
});
