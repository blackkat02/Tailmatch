import { describe, expect, it } from "vitest";
import { findLongest } from "../game/findLongest.ts";
import type { Level } from "../game/types.ts";
import data from "./levels.json";

const levels = data as Level[];

describe("levels.json", () => {
  it("has levels with unique ids", () => {
    expect(levels.length).toBeGreaterThan(0);
    expect(new Set(levels.map((level) => level.id)).size).toBe(levels.length);
  });

  it.each(levels)("level $id: best is exact", ({ tiles, best }) => {
    expect(best).toBe(findLongest(tiles).length);
  });
});
