import type { Direction, GameState, Grid } from './types';

export function createEmptyGrid(size = 4): Grid {
  return Array.from({ length: size }, () => Array<number>(size).fill(0));
}

export function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

export function spawnRandomTile(grid: Grid, rng: () => number = Math.random): boolean {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return false;
  const [r, c] = empty[Math.floor(rng() * empty.length)];
  grid[r][c] = rng() < 0.9 ? 2 : 4;
  return true;
}

export function createInitialState(size = 4, bestScore = 0, rng: () => number = Math.random): GameState {
  const grid = createEmptyGrid(size);
  spawnRandomTile(grid, rng);
  spawnRandomTile(grid, rng);
  return {
    size,
    grid,
    score: 0,
    bestScore,
    moves: 0,
    won: false,
    over: false,
    history: [],
  };
}

/** Slide and merge a single row to the left; returns the new row and points earned. */
export function slideLineLeft(line: number[]): { row: number[]; gained: number } {
  const nonZero = line.filter((v) => v !== 0);
  const merged: number[] = [];
  let gained = 0;

  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2;
      merged.push(val);
      gained += val;
      i++;
    } else {
      merged.push(nonZero[i]);
    }
  }

  while (merged.length < line.length) {
    merged.push(0);
  }
  return { row: merged, gained };
}

function rotateCW(grid: Grid): Grid {
  const n = grid.length;
  const out = createEmptyGrid(n);
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      out[c][n - 1 - r] = grid[r][c];
    }
  }
  return out;
}

function gridsEqual(a: Grid, b: Grid): boolean {
  for (let r = 0; r < a.length; r++) {
    for (let c = 0; c < a[r].length; c++) {
      if (a[r][c] !== b[r][c]) return false;
    }
  }
  return true;
}

export function hasMovesAvailable(grid: Grid): boolean {
  const n = grid.length;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] === 0) return true;
      if (r + 1 < n && grid[r][c] === grid[r + 1][c]) return true;
      if (c + 1 < n && grid[r][c] === grid[r][c + 1]) return true;
    }
  }
  return false;
}

export function move(state: GameState, dir: Direction, rng: () => number = Math.random): boolean {
  if (state.over) return false;

  // Rotate so every direction maps to a left slide
  const rotations: Record<Direction, number> = { left: 0, down: 1, right: 2, up: 3 };
  let work = cloneGrid(state.grid);
  for (let i = 0; i < rotations[dir]; i++) work = rotateCW(work);

  let totalGained = 0;
  work = work.map((row) => {
    const res = slideLineLeft(row);
    totalGained += res.gained;
    return res.row;
  });

  // Rotate back to original orientation
  const back = (4 - rotations[dir]) % 4;
  for (let i = 0; i < back; i++) work = rotateCW(work);

  if (gridsEqual(state.grid, work)) {
    return false;
  }

  state.history.push({
    grid: cloneGrid(state.grid),
    score: state.score,
    moves: state.moves,
  });
  if (state.history.length > 20) state.history.shift();

  state.grid = work;
  state.score += totalGained;
  state.bestScore = Math.max(state.bestScore, state.score);
  state.moves += 1;

  if (!state.won && work.some((row) => row.some((v) => v >= 2048))) {
    state.won = true;
  }

  spawnRandomTile(state.grid, rng);
  state.over = !hasMovesAvailable(state.grid);
  return true;
}

export function undoMove(state: GameState): boolean {
  const prev = state.history.pop();
  if (!prev) return false;
  state.grid = prev.grid;
  state.score = prev.score;
  state.moves = prev.moves;
  state.over = false;
  return true;
}
