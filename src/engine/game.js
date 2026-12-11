/**
 * Pure Connect 4 game engine (UI-agnostic).
 */

export const ROWS = 6;
export const COLS = 7;
export const WIN_LENGTH = 4;
export const EMPTY = 0;
export const PLAYER_1 = 1;
export const PLAYER_2 = 2;

const DIRECTIONS = [
  [0, 1],  // Horizontal
  [1, 0],  // Vertical
  [1, 1],  // Diagonal \
  [-1, 1]  // Diagonal /
];

/**
 * Create a fresh 7x6 Connect 4 game state.
 */
export function createGameState() {
  const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
  return {
    grid,
    currentPlayer: PLAYER_1,
    status: 'in_progress',
    winner: null,
    winningCells: [],
    moveHistory: []
  };
}

/**
 * Clone a 2D grid array.
 */
function cloneGrid(grid) {
  return grid.map((row) => row.slice());
}

/**
 * Return lowest empty row index (0..5) in `col`, or -1 if full or invalid.
 */
export function getAvailableRow(grid, col) {
  if (!Number.isInteger(col) || col < 0 || col >= COLS) {
    return -1;
  }
  for (let row = ROWS - 1; row >= 0; row--) {
    if (grid[row][col] === EMPTY) {
      return row;
    }
  }
  return -1;
}

/**
 * Return array of playable column indices (0..6).
 */
export function getValidColumns(state) {
  if (state.status !== 'in_progress') {
    return [];
  }
  const cols = [];
  for (let col = 0; col < COLS; col++) {
    if (getAvailableRow(state.grid, col) !== -1) {
      cols.push(col);
    }
  }
  return cols;
}

/**
 * Collect all winning coordinates passing through (row, col) for `player`.
 */
export function findWinningCells(grid, row, col, player) {
  const winningSet = new Map();

  for (const [dr, dc] of DIRECTIONS) {
    const line = [{ row, col }];

    for (let step = 1; step < COLS; step++) {
      const r = row + dr * step;
      const c = col + dc * step;
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS || grid[r][c] !== player) {
        break;
      }
      line.push({ row: r, col: c });
    }

    for (let step = 1; step < COLS; step++) {
      const r = row - dr * step;
      const c = col - dc * step;
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS || grid[r][c] !== player) {
        break;
      }
      line.push({ row: r, col: c });
    }

    if (line.length >= WIN_LENGTH) {
      for (const cell of line) {
        winningSet.set(`${cell.row},${cell.col}`, cell);
      }
    }
  }

  return Array.from(winningSet.values());
}

/**
 * Pure transition: drop a disc into `col` for the current player.
 */
export function dropDisc(state, col) {
  if (state.status !== 'in_progress') {
    return { ok: false, reason: 'GAME_OVER' };
  }
  if (!Number.isInteger(col) || col < 0 || col >= COLS) {
    return { ok: false, reason: 'INVALID_COLUMN' };
  }

  const row = getAvailableRow(state.grid, col);
  if (row === -1) {
    return { ok: false, reason: 'COLUMN_FULL' };
  }

  const player = state.currentPlayer;
  const nextGrid = cloneGrid(state.grid);
  nextGrid[row][col] = player;

  const move = { row, col, player };
  const nextHistory = [...state.moveHistory, move];
  const winningCells = findWinningCells(nextGrid, row, col, player);

  if (winningCells.length > 0) {
    return {
      ok: true,
      move,
      state: {
        grid: nextGrid,
        currentPlayer: player,
        status: 'won',
        winner: player,
        winningCells,
        moveHistory: nextHistory
      }
    };
  }

  if (nextHistory.length === ROWS * COLS) {
    return {
      ok: true,
      move,
      state: {
        grid: nextGrid,
        currentPlayer: player,
        status: 'draw',
        winner: null,
        winningCells: [],
        moveHistory: nextHistory
      }
    };
  }

  return {
    ok: true,
    move,
    state: {
      grid: nextGrid,
      currentPlayer: player === PLAYER_1 ? PLAYER_2 : PLAYER_1,
      status: 'in_progress',
      winner: null,
      winningCells: [],
      moveHistory: nextHistory
    }
  };
}

/**
 * Determine whether Undo is currently allowed for the given mode.
 */
export function canUndo(state, mode = 'local_2p') {
  if (state.status !== 'in_progress') {
    return false;
  }
  const requiredMoves = mode === 'vs_ai' ? 2 : 1;
  return state.moveHistory.length >= requiredMoves;
}

/**
 * Pure transition: undo the last `count` moves when game is in progress.
 */
export function undoMove(state, count = 1) {
  if (state.status !== 'in_progress' || !Number.isInteger(count) || count < 1) {
    return { ok: false, reason: 'CANNOT_UNDO' };
  }
  if (state.moveHistory.length < count) {
    return { ok: false, reason: 'CANNOT_UNDO' };
  }

  const nextGrid = cloneGrid(state.grid);
  const nextHistory = state.moveHistory.slice();
  let lastRemoved = null;

  for (let i = 0; i < count; i++) {
    lastRemoved = nextHistory.pop();
    nextGrid[lastRemoved.row][lastRemoved.col] = EMPTY;
  }

  return {
    ok: true,
    state: {
      grid: nextGrid,
      currentPlayer: lastRemoved.player,
      status: 'in_progress',
      winner: null,
      winningCells: [],
      moveHistory: nextHistory
    }
  };
}
