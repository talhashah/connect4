# Module Contract: Pure Game Engine & AI (`src/engine/`)

**Feature**: `001-connect4-web-app` | **Date**: 2026-12-11

This contract defines the boundary between the UI-agnostic game engine (`src/engine/`) and the browser UI (`src/ui/`).

## `src/engine/game.js`

- `createGameState() -> GameState`
  - Returns a fresh 6×7 board, `currentPlayer: 1`, `status: 'in_progress'`, `winner: null`, `winningCells: []`, `moveHistory: []`.

- `getAvailableRow(grid, col) -> number | -1`
  - Returns the lowest empty row index (`0..5`) in `col`, or `-1` if `col` is full or out of bounds.

- `getValidColumns(state) -> number[]`
  - Returns array of column indices (`0..6`) that have at least one empty cell when `state.status === 'in_progress'`, or `[]` if game over.

- `dropDisc(state, col) -> { ok: true, state: GameState, move: Move } | { ok: false, reason: 'GAME_OVER' | 'INVALID_COLUMN' | 'COLUMN_FULL' }`
  - Pure transition: never mutates the input `state`.

- `canUndo(state, mode) -> boolean`
  - Returns `true` iff `state.status === 'in_progress'` and `moveHistory.length >= (mode === 'vs_ai' ? 2 : 1)`.

- `undoMove(state, count = 1) -> { ok: true, state: GameState } | { ok: false, reason: 'CANNOT_UNDO' }`
  - Pure transition: removes the last `count` moves when `state.status === 'in_progress'` and `moveHistory.length >= count`.

## `src/engine/ai.js`

- `chooseAiMove(state, difficulty) -> number`
  - `difficulty`: `'easy' | 'medium' | 'hard'`.
  - Precondition: `state.status === 'in_progress'` and at least one valid column exists.
  - Returns a valid column index (`0..6`). Never mutates `state`.
