import { writeFileSync } from "node:fs";
import { findLongest } from "../src/game/findLongest.ts";
import { createRandom, randomInt, type Random } from "../src/game/random.ts";
import { rateDifficulty } from "../src/game/rateDifficulty.ts";
import type { Difficulty, Level, Tile } from "../src/game/types.ts";

type Band = {
  difficulty: Difficulty;
  tiles: [min: number, max: number];
  numbers: number; // distinct numbers: fewer means more choices per move
  accepts: (share: number) => boolean; // share of random games that reach the best
};

// Starting guesses. Tune them after playing.
const CONFIG = {
  seed: 1,
  levelsPerDifficulty: 20,
  forcedLevels: 3, // the first easy levels never offer a choice after the start
  minChainShare: 0.6,
  maxAttempts: 200_000,
  bands: [
    { difficulty: "easy", tiles: [5, 7], numbers: 7, accepts: (share) => share > 0.4 },
    { difficulty: "medium", tiles: [7, 10], numbers: 6, accepts: (share) => share >= 0.1 && share <= 0.4 },
    { difficulty: "hard", tiles: [8, 12], numbers: 6, accepts: (share) => share < 0.1 },
  ] satisfies Band[] as Band[],
};

type Candidate = { tiles: Tile[]; best: number; share: number };

// No doubles (3-3) and no identical tiles.
function randomTiles(band: Band, random: Random): Tile[] {
  const count = randomInt(random, ...band.tiles);
  const seen = new Set<string>();
  const tiles: Tile[] = [];

  while (tiles.length < count) {
    const left = randomInt(random, 1, band.numbers);
    const right = randomInt(random, 1, band.numbers);
    const key = `${left}-${right}`;
    if (left === right || seen.has(key)) continue;

    seen.add(key);
    tiles.push({ id: tiles.length + 1, left, right });
  }

  return tiles;
}

// Every left number is unique, so there is never more than one tile to append.
function isForced(tiles: Tile[]): boolean {
  return new Set(tiles.map((tile) => tile.left)).size === tiles.length;
}

function generateBand(band: Band, random: Random): Candidate[] {
  const forcedCount = band.difficulty === "easy" ? CONFIG.forcedLevels : 0;
  const forced: Candidate[] = [];
  const open: Candidate[] = [];

  for (let attempt = 0; attempt < CONFIG.maxAttempts; attempt++) {
    if (forced.length + open.length === CONFIG.levelsPerDifficulty) break;

    const tiles = randomTiles(band, random);
    const group = isForced(tiles) ? forced : open;
    const limit = group === forced ? forcedCount : CONFIG.levelsPerDifficulty - forcedCount;
    if (group.length === limit) continue;

    const best = findLongest(tiles).length;
    if (best < tiles.length * CONFIG.minChainShare) continue;

    const share = rateDifficulty(tiles, best, random);
    if (band.accepts(share)) group.push({ tiles, best, share });
  }

  if (forced.length + open.length < CONFIG.levelsPerDifficulty) {
    throw new Error(`${band.difficulty}: not enough levels, change CONFIG`);
  }

  const byShare = (a: Candidate, b: Candidate) => b.share - a.share;
  return [...forced.sort((a, b) => a.tiles.length - b.tiles.length), ...open.sort(byShare)];
}

const random = createRandom(CONFIG.seed);
const levels: Level[] = [];

for (const band of CONFIG.bands) {
  for (const { tiles, best, share } of generateBand(band, random)) {
    const id = levels.length + 1;
    levels.push({ id, difficulty: band.difficulty, tiles, best });
    console.log(`${id} ${band.difficulty}: best ${best} of ${tiles.length} tiles, random wins ${Math.round(share * 100)}%`);
  }
}

// One level per line, so picking levels by hand is easy.
const json = `[\n${levels.map((level) => `  ${JSON.stringify(level)}`).join(",\n")}\n]\n`;
writeFileSync(new URL("../src/data/levels.json", import.meta.url), json);
