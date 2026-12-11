import {
  ROWS,
  COLS,
  EMPTY,
  PLAYER_1,
  PLAYER_2,
  getValidColumns,
  dropDisc
} from './game.js';

const CENTER_ORDER = [3, 2, 4, 1, 5, 0, 6];
const HARD_DEPTH = 5;

/**
 * Order valid columns center-first for stronger Alpha-Beta pruning.
 */
function orderedValidColumns(state) {
  const valid = new Set(getValidColumns(state));
  return CENTER_ORDER.filter((col) => valid.has(col));
}

/**
 * Find a column that gives `player` an immediate win, or -1 if none.
 */
function findImmediateWin(state, player) {
  const probeState = { ...state, currentPlayer: player };
  for (const col of orderedValidColumns(state)) {
    const res = dropDisc(probeState, col);
    if (res.ok && res.state.status === 'won') {
      return col;
    }
  }
  return -1;
}

/**
 * Score a 4-cell window from `aiPlayer`'s perspective.
 */
function scoreWindow(window, aiPlayer, humanPlayer) {
  let aiCount = 0;
  let humanCount = 0;
  let emptyCount = 0;

  for (const cell of window) {
    if (cell === aiPlayer) aiCount++;
    else if (cell === humanPlayer) humanCount++;
    else emptyCount++;
  }

  if (aiCount === 4) return 10000;
  if (humanCount === 4) return -10000;
  if (aiCount === 3 && emptyCount === 1) return 15;
  if (aiCount === 2 && emptyCount === 2) return 4;
  if (humanCount === 3 && emptyCount === 1) return -18;
  if (humanCount === 2 && emptyCount === 2) return -3;
  return 0;
}

/**
 * Heuristic board evaluation for Minimax leaf nodes.
 */
function evaluateBoard(grid, aiPlayer) {
  const humanPlayer = aiPlayer === PLAYER_1 ? PLAYER_2 : PLAYER_1;
  let score = 0;

  // Center column control bonus
  const centerCol = Math.floor(COLS / 2);
  for (let r = 0; r < ROWS; r++) {
    if (grid[r][centerCol] === aiPlayer) score += 6;
    else if (grid[r][centerCol] === humanPlayer) score -= 6;
  }

  // Horizontal windows
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      score += scoreWindow(
        [grid[r][c], grid[r][c + 1], grid[r][c + 2], grid[r][c + 3]],
        aiPlayer,
        humanPlayer
      );
    }
  }

  // Vertical windows
  for (let c = 0; c < COLS; c++) {
    for (let r = 0; r <= ROWS - 4; r++) {
      score += scoreWindow(
        [grid[r][c], grid[r + 1][c], grid[r + 2][c], grid[r + 3][c]],
        aiPlayer,
        humanPlayer
      );
    }
  }

  // Diagonal \ windows
  for (let r = 0; r <= ROWS - 4; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      score += scoreWindow(
        [grid[r][c], grid[r + 1][c + 1], grid[r + 2][c + 2], grid[r + 3][c + 3]],
        aiPlayer,
        humanPlayer
      );
    }
  }

  // Diagonal / windows
  for (let r = 3; r < ROWS; r++) {
    for (let c = 0; c <= COLS - 4; c++) {
      score += scoreWindow(
        [grid[r][c], grid[r - 1][c + 1], grid[r - 2][c + 2], grid[r - 3][c + 3]],
        aiPlayer,
        humanPlayer
      );
    }
  }

  return score;
}

/**
 * Minimax with Alpha-Beta pruning.
 */
function minimax(state, depth, alpha, beta, maximizing, aiPlayer) {
  if (state.status === 'won') {
    const winScore = 100000 + depth;
    return { score: state.winner === aiPlayer ? winScore : -winScore, col: null };
  }
  if (state.status === 'draw') {
    return { score: 0, col: null };
  }
  if (depth === 0) {
    return { score: evaluateBoard(state.grid, aiPlayer), col: null };
  }

  const validCols = orderedValidColumns(state);
  let bestCol = validCols[0];

  if (maximizing) {
    let value = -Infinity;
    for (const col of validCols) {
      const next = dropDisc(state, col).state;
      const result = minimax(next, depth - 1, alpha, beta, false, aiPlayer);
      if (result.score > value) {
        value = result.score;
        bestCol = col;
      }
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return { score: value, col: bestCol };
  }

  let value = Infinity;
  for (const col of validCols) {
    const next = dropDisc(state, col).state;
    const result = minimax(next, depth - 1, alpha, beta, true, aiPlayer);
    if (result.score < value) {
      value = result.score;
      bestCol = col;
    }
    beta = Math.min(beta, value);
    if (alpha >= beta) break;
  }
  return { score: value, col: bestCol };
}

/**
 * Choose a valid column index (0..6) for the computer opponent.
 */
export function chooseAiMove(state, difficulty = 'medium') {
  const validCols = orderedValidColumns(state);
  if (validCols.length === 0) {
    throw new Error('No valid columns available for AI move.');
  }

  const aiPlayer = state.currentPlayer;
  const humanPlayer = aiPlayer === PLAYER_1 ? PLAYER_2 : PLAYER_1;

  if (difficulty === 'easy') {
    return validCols[Math.floor(Math.random() * validCols.length)];
  }

  // Medium & Hard both take immediate wins and block immediate threats
  const winCol = findImmediateWin(state, aiPlayer);
  if (winCol !== -1) return winCol;

  const blockCol = findImmediateWin(state, humanPlayer);
  if (blockCol !== -1) return blockCol;

  if (difficulty === 'medium') {
    // Prefer center columns with light randomness
    const topChoices = validCols.slice(0, Math.min(3, validCols.length));
    return topChoices[Math.floor(Math.random() * topChoices.length)];
  }

  // Hard: Minimax with Alpha-Beta pruning
  const { col } = minimax(state, HARD_DEPTH, -Infinity, Infinity, true, aiPlayer);
  return col ?? validCols[0];
}
