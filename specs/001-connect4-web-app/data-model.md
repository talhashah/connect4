# Data Model: Connect 4 Mobile-First Web Game

**Feature**: `001-connect4-web-app` | **Date**: 2026-12-11

## Constants

- `ROWS = 6` (index `0` is top row, index `5` is bottom row)
- `COLS = 7` (index `0` is leftmost column, index `6` is rightmost column)
- `WIN_LENGTH = 4`
- `PLAYER_1 = 1` (Red)
- `PLAYER_2 = 2` (Yellow / Computer)
- `EMPTY = 0`

## Entities

### 1. `GameBoard` / `GameState`
Represents the immutable or cleanly encapsulated state of a single round.

| Field | Type | Description |
|-------|------|-------------|
| `grid` | `number[][]` (6×7) | Cell values: `0` (empty), `1` (Player 1), `2` (Player 2) |
| `currentPlayer` | `1 \| 2` | Player whose turn it is next |
| `status` | `'in_progress' \| 'won' \| 'draw'` | Current round lifecycle state |
| `winner` | `1 \| 2 \| null` | Winning player when `status === 'won'`, else `null` |
| `winningCells` | `Array<{ row: number, col: number }>` | All coordinates participating in the winning line(s) |
| `moveHistory` | `Move[]` | Ordered stack of moves played in the current round |

### 2. `Move`
| Field | Type | Description |
|-------|------|-------------|
| `row` | `number` (`0..5`) | Row index where the disc landed |
| `col` | `number` (`0..6`) | Column index chosen |
| `player` | `1 \| 2` | Player who dropped the disc |

### 3. `GameModeConfig`
| Field | Type | Description |
|-------|------|-------------|
| `mode` | `'local_2p' \| 'vs_ai'` | Active play mode |
| `difficulty` | `'easy' \| 'medium' \| 'hard'` | AI difficulty (used when `mode === 'vs_ai'`) |

### 4. `SessionScore`
| Field | Type | Description |
|-------|------|-------------|
| `player1` | `number` | Cumulative wins for Player 1 |
| `player2` | `number` | Cumulative wins for Player 2 (or Computer) |
| `draws` | `number` | Cumulative draws |

## Validation & State Transitions

1. **Drop Disc (`dropDisc(state, col)`)**:
   - Reject if `state.status !== 'in_progress'`.
   - Reject if `col < 0 || col >= 7` or `!Number.isInteger(col)`.
   - Find lowest `row` (`5` down to `0`) where `grid[row][col] === 0`. If none, reject (`COLUMN_FULL`).
   - Place `currentPlayer` at `(row, col)`, append `Move` to `moveHistory`.
   - Check win from `(row, col)` across all 4 axes (`horizontal`, `vertical`, `diagDownRight`, `diagUpRight`), collecting all consecutive cells in any axis with length ≥ 4.
   - If winning cells found → `status = 'won'`, `winner = currentPlayer`, `winningCells = ...`.
   - Else if `moveHistory.length === 42` → `status = 'draw'`.
   - Else → `currentPlayer = currentPlayer === 1 ? 2 : 1`.

2. **Undo (`undoLastMove(state, count)`)**:
   - Only allowed when `state.status === 'in_progress'` and `state.moveHistory.length >= count`.
   - Pops `count` moves (`1` in `local_2p`, `2` in `vs_ai`), clears those cells to `0`, and restores `currentPlayer` to the player of the last popped move.
