import {
  PLAYER_1,
  PLAYER_2,
  createGameState,
  dropDisc,
  getValidColumns
} from '../../src/engine/game.js';
import { chooseAiMove } from '../../src/engine/ai.js';

const { describe, test, assert } = globalThis.__TEST_HARNESS__ || await (async () => {
  const nodeTest = await import('node:test');
  const nodeAssert = await import('node:assert/strict');
  return {
    describe: nodeTest.describe,
    test: nodeTest.test,
    assert: nodeAssert.default
  };
})();

describe('Connect 4 AI Opponent (US2)', () => {
  test('returns a valid column for easy, medium, and hard without mutating state', () => {
    const state = createGameState();
    const snapshot = JSON.stringify(state);
    for (const diff of ['easy', 'medium', 'hard']) {
      const col = chooseAiMove(state, diff);
      assert.equal(getValidColumns(state).includes(col), true, `${diff} returned invalid column ${col}`);
    }
    assert.equal(JSON.stringify(state), snapshot);
  });

  test('never picks a full column', () => {
    let s = createGameState();
    // Fill columns 0..5 partially/fully so only column 6 is open
    // Fill col 0 (6 discs)
    for (let i = 0; i < 6; i++) {
      s = dropDisc(s, 0).state;
    }
    for (const diff of ['easy', 'medium', 'hard']) {
      const col = chooseAiMove(s, diff);
      assert.notEqual(col, 0);
      assert.equal(getValidColumns(s).includes(col), true);
    }
  });

  test('medium and hard take an immediate winning move', () => {
    // Player 2 (AI) has 3 in col 5, Player 1 has scattered moves
    let s = createGameState();
    for (const col of [0, 5, 1, 5, 2, 5, 4]) {
      s = dropDisc(s, col).state;
    }
    // Now it is Player 2's turn and col 5 gives vertical win
    assert.equal(s.currentPlayer, PLAYER_2);
    assert.equal(chooseAiMove(s, 'medium'), 5);
    assert.equal(chooseAiMove(s, 'hard'), 5);
  });

  test('medium and hard block opponent immediate 3-in-a-row threat', () => {
    // Player 1 has 0, 1, 2 on bottom row; Player 2 played 6, 6; Player 1 played 2 -> next P2 must block col 3
    let s = createGameState();
    for (const col of [0, 6, 1, 6, 2]) {
      s = dropDisc(s, col).state;
    }
    assert.equal(s.currentPlayer, PLAYER_2);
    assert.equal(chooseAiMove(s, 'medium'), 3);
    assert.equal(chooseAiMove(s, 'hard'), 3);
  });

  test('hard difficulty completes within 100ms', () => {
    let s = createGameState();
    for (const col of [3, 3, 2, 4, 2]) {
      s = dropDisc(s, col).state;
    }
    const start = performance.now();
    const col = chooseAiMove(s, 'hard');
    const elapsed = performance.now() - start;
    assert.equal(getValidColumns(s).includes(col), true);
    assert.ok(elapsed < 100, `Hard AI took ${elapsed.toFixed(1)}ms (expected < 100ms)`);
  });
});
