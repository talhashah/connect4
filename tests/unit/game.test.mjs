import {
  ROWS,
  COLS,
  EMPTY,
  PLAYER_1,
  PLAYER_2,
  createGameState,
  getAvailableRow,
  getValidColumns,
  dropDisc,
  canUndo,
  undoMove
} from '../../src/engine/game.js';

const { describe, test, assert } = globalThis.__TEST_HARNESS__ || await (async () => {
  const nodeTest = await import('node:test');
  const nodeAssert = await import('node:assert/strict');
  return {
    describe: nodeTest.describe,
    test: nodeTest.test,
    assert: nodeAssert.default
  };
})();

describe('Connect 4 Game Engine — Core Rules (US1)', () => {
  test('createGameState initializes 6x7 empty grid with Player 1 turn', () => {
    const state = createGameState();
    assert.equal(state.grid.length, ROWS);
    assert.equal(state.grid[0].length, COLS);
    assert.equal(state.currentPlayer, PLAYER_1);
    assert.equal(state.status, 'in_progress');
    assert.equal(state.winner, null);
    assert.deepEqual(state.winningCells, []);
    assert.deepEqual(state.moveHistory, []);
    assert.equal(state.grid[5][3], EMPTY);
  });

  test('dropDisc enforces gravity and alternates turns without mutating prior state', () => {
    const s0 = createGameState();
    const r1 = dropDisc(s0, 3);
    assert.equal(r1.ok, true);
    assert.equal(r1.move.row, 5);
    assert.equal(r1.move.col, 3);
    assert.equal(r1.move.player, PLAYER_1);
    assert.equal(r1.state.grid[5][3], PLAYER_1);
    assert.equal(r1.state.currentPlayer, PLAYER_2);
    assert.equal(s0.grid[5][3], EMPTY, 'original state must remain unmutated');

    const r2 = dropDisc(r1.state, 3);
    assert.equal(r2.ok, true);
    assert.equal(r2.move.row, 4);
    assert.equal(r2.state.grid[4][3], PLAYER_2);
    assert.equal(r2.state.currentPlayer, PLAYER_1);
  });

  test('rejects out-of-bounds and full columns cleanly', () => {
    let state = createGameState();
    assert.equal(dropDisc(state, -1).ok, false);
    assert.equal(dropDisc(state, 7).ok, false);
    assert.equal(dropDisc(state, 1.5).ok, false);

    for (let i = 0; i < ROWS; i++) {
      const res = dropDisc(state, 0);
      assert.equal(res.ok, true);
      state = res.state;
    }
    assert.equal(getAvailableRow(state.grid, 0), -1);
    assert.equal(getValidColumns(state).includes(0), false);

    const fullAttempt = dropDisc(state, 0);
    assert.equal(fullAttempt.ok, false);
    assert.equal(fullAttempt.reason, 'COLUMN_FULL');
  });

  test('detects horizontal, vertical, and both diagonal wins', () => {
    // Horizontal win for Player 1 on bottom row
    let s = createGameState();
    for (const col of [0, 0, 1, 1, 2, 2, 3]) {
      s = dropDisc(s, col).state;
    }
    assert.equal(s.status, 'won');
    assert.equal(s.winner, PLAYER_1);
    assert.equal(s.winningCells.length, 4);

    // Vertical win for Player 1 in col 4
    s = createGameState();
    for (const col of [4, 5, 4, 5, 4, 5, 4]) {
      s = dropDisc(s, col).state;
    }
    assert.equal(s.status, 'won');
    assert.equal(s.winner, PLAYER_1);
    assert.equal(s.winningCells.length, 4);

    // Diagonal / (bottom-left to top-right) win for Player 1
    s = createGameState();
    const diagMoves = [
      0, // P1 (5,0)
      1, // P2 (5,1)
      1, // P1 (4,1)
      2, // P2 (5,2)
      2, // P1 (4,2)
      3, // P2 (5,3)
      2, // P1 (3,2)
      3, // P2 (4,3)
      3, // P1 (3,3)
      6, // P2 (5,6)
      3  // P1 (2,3) -> wins!
    ];
    for (const col of diagMoves) {
      s = dropDisc(s, col).state;
    }
    assert.equal(s.status, 'won');
    assert.equal(s.winner, PLAYER_1);
    assert.equal(s.winningCells.length, 4);
  });

  test('rejects moves after game over', () => {
    let s = createGameState();
    for (const col of [0, 0, 1, 1, 2, 2, 3]) {
      s = dropDisc(s, col).state;
    }
    assert.equal(s.status, 'won');
    const after = dropDisc(s, 4);
    assert.equal(after.ok, false);
    assert.equal(after.reason, 'GAME_OVER');
    assert.deepEqual(getValidColumns(s), []);
  });

  test('detects draw when all 42 cells are filled without a winner', () => {
    let s = createGameState();
    const sequence = [
      0, 2, 2, 0, 0, 2, 2, 0, 0, 2, 2, 0,
      1, 3, 3, 1, 1, 3, 3, 1, 1, 3, 3, 1,
      4, 6, 6, 4, 4, 6, 6, 4, 4, 6, 6, 4,
      5, 5, 5, 5, 5, 5
    ];
    for (const col of sequence) {
      const res = dropDisc(s, col);
      assert.equal(res.ok, true, `move in col ${col} should succeed`);
      s = res.state;
    }
    assert.equal(s.moveHistory.length, 42);
    assert.equal(s.status, 'draw');
    assert.equal(s.winner, null);
  });

  test('canUndo and undoMove revert 1 move in local_2p and 2 moves in vs_ai', () => {
    let s = createGameState();
    assert.equal(canUndo(s, 'local_2p'), false);
    assert.equal(undoMove(s, 1).ok, false);

    s = dropDisc(s, 3).state;
    assert.equal(canUndo(s, 'local_2p'), true);
    assert.equal(canUndo(s, 'vs_ai'), false);

    s = dropDisc(s, 4).state;
    assert.equal(canUndo(s, 'vs_ai'), true);

    // Undo 1 move in local_2p
    const u1 = undoMove(s, 1);
    assert.equal(u1.ok, true);
    assert.equal(u1.state.grid[5][4], EMPTY);
    assert.equal(u1.state.currentPlayer, PLAYER_2);
    assert.equal(u1.state.moveHistory.length, 1);

    // Undo 2 moves in vs_ai
    const u2 = undoMove(s, 2);
    assert.equal(u2.ok, true);
    assert.equal(u2.state.grid[5][3], EMPTY);
    assert.equal(u2.state.grid[5][4], EMPTY);
    assert.equal(u2.state.currentPlayer, PLAYER_1);
    assert.equal(u2.state.moveHistory.length, 0);

    // Disabled after game over
    let won = createGameState();
    for (const col of [0, 0, 1, 1, 2, 2, 3]) {
      won = dropDisc(won, col).state;
    }
    assert.equal(canUndo(won, 'local_2p'), false);
    assert.equal(undoMove(won, 1).ok, false);
  });
});
