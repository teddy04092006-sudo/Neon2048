export type Direction = 'up' | 'down' | 'left' | 'right';
export type Grid = number[][];

export interface HistoryEntry {
  grid: Grid;
  score: number;
  moves: number;
}

export interface GameState {
  size: number;
  grid: Grid;
  score: number;
  bestScore: number;
  moves: number;
  won: boolean;
  over: boolean;
  history: HistoryEntry[];
}
