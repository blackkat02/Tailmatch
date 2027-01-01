export type Tile = { id: number; left: number; right: number };

export type Difficulty = "easy" | "medium" | "hard";

export type Level = {
  id: number;
  difficulty: Difficulty;
  tiles: Tile[];
  best: number; // length of the longest possible chain
};
