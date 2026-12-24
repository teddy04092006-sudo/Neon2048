import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialState,
  hasMovesAvailable,
  move,
  slideLineLeft,
  undoMove,
} from '../src/engine/board.ts';

describe('Neon2048 board engine', () => {
  it('slides and merges pairs only once per move', () => {
    assert.deepEqual(slideLineLeft([2, 2, 2, 0]), { row: [4, 2, 0, 0], gained: 4 });
    assert.deepEqual(slideLineLeft([2, 2, 4, 4]), { row: [4, 8, 0, 0], gained: 12 });
    assert.deepEqual(slideLineLeft([0, 2, 0, 2]), { row: [4, 0, 0, 0], gained: 4 });
  });

  it('updates score, moves, and supports undoMove()', () => {
    const state = createInitialState(4, 0, () => 0.1);
    state.grid = [
      [2, 2, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ];

    const moved = move(state, 'left', () => 0.1);
    assert.equal(moved, true);
    assert.equal(state.score, 4);
    assert.equal(state.moves, 1);
    assert.equal(state.grid[0][0], 4);

    const undone = undoMove(state);
    assert.equal(undone, true);
    assert.equal(state.score, 0);
    assert.equal(state.moves, 0);
    assert.deepEqual(state.grid[0], [2, 2, 0, 0]);
  });

  it('detects when no valid moves remain', () => {
    const fullStuck = [
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ];
    assert.equal(hasMovesAvailable(fullStuck), false);

    const mergeable = [
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 4],
    ];
    assert.equal(hasMovesAvailable(mergeable), true);
  });
});
