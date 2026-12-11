# Feature Specification: Connect 4 Mobile-First Web Game

**Feature Branch**: `001-connect4-web-app`

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "Format is Browser Web App but Mobile First Design. Game Mode is both and let's go with your suggested features and polish."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Local 2-Player Connect 4 Match (Priority: P1)

Two players share a device to play a complete game of Connect 4 on a standard 7-column by 6-row vertical grid. Players take turns dropping colored discs (Player 1: Red, Player 2: Yellow) into any non-full column. Discs fall to the lowest unoccupied row in that column. The game detects horizontal, vertical, and diagonal four-in-a-row wins as well as draws, highlights the winning four discs, and allows starting a new round immediately.

**Why this priority**: Core Connect 4 gameplay is the foundation of the entire application; without accurate turn-taking, gravity, and win/draw detection, no other mode or polish has value.

**Independent Test**: Open the app in Local 2-Player mode, alternate dropping discs in columns, verify gravity placement, test a 4-in-a-row win (horizontal, vertical, and diagonal), verify winning discs are highlighted, and start a new round.

**Acceptance Scenarios**:

1. **Given** a fresh 7x6 board in Local 2-Player mode with Player 1 (Red) to move, **When** Player 1 selects column 4, **Then** a Red disc lands in the bottom-most row (row 6) of column 4, and the active turn indicator switches to Player 2 (Yellow).
2. **Given** a column already contains 6 discs, **When** the active player selects that column, **Then** no disc is placed, the board state does not change, the turn remains with the same player, and a clear "column full" indicator is shown.
3. **Given** a board state where placing a disc creates 4 or more consecutive same-color discs horizontally, vertically, or diagonally, **When** that disc lands, **Then** the game ends immediately, announces the winning player, visually highlights the winning discs, and locks the board against further moves until a new round starts.
4. **Given** 41 discs are on the board with no winner and the last open cell does not complete 4-in-a-row, **When** the final disc is placed, **Then** the game ends in a Draw state and announces a tie.

---

### User Story 2 - Single-Player vs. Computer Opponent (Priority: P2)

A solo player selects "vs. Computer" mode and chooses a difficulty level (Easy, Medium, or Hard). After the human player drops a disc, the computer automatically responds with its own move after a brief, natural pause so the human can follow what happened.

**Why this priority**: Single-player mode lets users enjoy the game anytime without a second person, while difficulty levels keep it approachable for beginners and engaging for experienced players.

**Independent Test**: Switch to vs. Computer mode on each difficulty (Easy, Medium, Hard), play a full game to win/loss/draw, and verify the computer only plays legal columns, blocks obvious 3-in-a-row threats on Medium/Hard, and never moves out of turn.

**Acceptance Scenarios**:

1. **Given** vs. Computer mode is active and it is the human player's turn, **When** the human drops a disc into a valid column and the game is not yet over, **Then** the board briefly indicates the computer is thinking and the computer places one disc in a valid non-full column before returning the turn to the human.
2. **Given** the computer is about to make a move on Medium or Hard difficulty and the human has 3-in-a-row with an open winning fourth slot, **When** the computer evaluates its move, **Then** the computer prioritizes taking its own immediate win first, or blocking the human's immediate win.
3. **Given** the human makes a winning or drawing move in vs. Computer mode, **When** the game ends, **Then** the computer does NOT make an extra move afterward.

---

### User Story 3 - Mobile-First Touch & Responsive Layout (Priority: P3)

A player opens the game on a smartphone in portrait orientation. The entire 7x6 board, turn status, and primary controls (New Game, Mode Switch, Undo) fit comfortably within a single mobile screen without horizontal scrolling or cramped touch targets, while scaling cleanly up to tablet and desktop viewports.

**Why this priority**: The user explicitly requested a mobile-first browser web app; touch ergonomics and single-screen fit on phones directly determine whether the game is pleasant to play.

**Independent Test**: View and play the game at a 375x667 mobile viewport and a 1280x800 desktop viewport, verifying zero horizontal overflow, comfortable tap targets for every column, and full keyboard navigation (Left/Right/Enter or 1-7 keys) on desktop.

**Acceptance Scenarios**:

1. **Given** a narrow mobile viewport (e.g., 375px wide), **When** the player views the game screen, **Then** all 7 columns, the active turn banner, and game controls are visible without horizontal scrolling and each column tap target is large enough for reliable thumb input.
2. **Given** a desktop or keyboard user, **When** the user presses Left/Right arrow keys and Enter/Space (or number keys 1-7), **Then** the column selection moves and drops a disc in the chosen column.

---

### User Story 4 - Session Scoreboard, Undo & Visual Polish (Priority: P4)

During a play session, the app tracks wins for Player 1, Player 2 (or Computer), and Draws. Players can undo the most recent move (or last human+AI turn pair in vs. Computer mode), see smooth disc-drop motion when a piece falls into place, and switch modes or reset scores cleanly.

**Why this priority**: Score tracking, undo, and drop feedback elevate the game from a bare prototype into a polished, replayable experience without complicating the core rules.

**Independent Test**: Play two rounds to verify the scoreboard increments accurately, test Undo mid-game (both in 2-player and vs. Computer modes), and verify Reset Scores clears the tally while starting a fresh board.

**Acceptance Scenarios**:

1. **Given** a game ends with a win or draw, **When** the result is announced, **Then** the corresponding session score counter increments by 1; starting a "New Round" keeps the session scores, while "Reset Scores" zeroes them.
2. **Given** an in-progress game with at least one move played in Local 2-Player mode, **When** the player activates Undo, **Then** the most recently placed disc is removed and the turn returns to the player who made that move.
3. **Given** vs. Computer mode is active and the human has made at least one move, **When** the human activates Undo while it is their turn, **Then** both the computer's last reply and the human's last move are undone together so it is the human's turn again.

### Edge Cases

- **Rapid repeated taps/clicks**: If a user taps a column multiple times rapidly while a disc drop is animating or while the computer is taking its turn, extra inputs MUST be ignored so double-drops or out-of-turn moves cannot occur.
- **Tapping after game over**: Tapping any column after a win or draw MUST do nothing; the player must start a New Round (or Undo if supported).
- **Mode or difficulty change mid-game**: Switching between Local 2-Player and vs. Computer (or changing AI difficulty) mid-game MUST cleanly reset the current board to a fresh round (and reset or separate scores clearly) so turn ownership never becomes inconsistent.
- **Multiple simultaneous lines of 4**: If a single move completes two 4-in-a-row lines at once (or a line of 5, 6, or 7 discs), all participating winning discs MUST be recognized and highlighted, and the win MUST count as exactly 1 round win.
- **Undo when board is empty**: The Undo control MUST be disabled when no moves are on the board (or while the computer is actively thinking).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST initialize and display a standard 7-column by 6-row Connect 4 board.
- **FR-002**: System MUST enforce gravity so every dropped disc occupies the lowest empty row in the selected column.
- **FR-003**: System MUST reject moves into full columns, out-of-range columns, or any column when the game is already over, without altering board state or current turn.
- **FR-004**: System MUST detect wins of 4 or more consecutive same-color discs horizontally, vertically, and diagonally (both `/` and `\` directions) immediately after each move.
- **FR-005**: System MUST detect a Draw when all 42 cells are filled without a winner.
- **FR-006**: System MUST highlight the winning discs when a player wins and clearly announce the winner or draw outcome.
- **FR-007**: System MUST support **Local 2-Player** mode with alternating turns between Player 1 (Red) and Player 2 (Yellow).
- **FR-008**: System MUST support **vs. Computer** mode with at least three selectable difficulty levels (Easy, Medium, Hard).
- **FR-009**: System MUST ensure the computer opponent never selects a full column, never moves after game over, and yields back to the human turn cleanly.
- **FR-010**: System MUST provide a **New Round** action that clears the board for a fresh game while preserving session scores, and a **Reset Scores** action that clears the session tally.
- **FR-011**: System MUST provide an **Undo** action that reverts the last move in Local 2-Player mode, or the last human + computer move pair in vs. Computer mode, and is disabled when no undoable move exists or during computer turn.
- **FR-012**: System MUST track and display session counts for Player 1 wins, Player 2 / Computer wins, and Draws.
- **FR-013**: System MUST present a mobile-first responsive layout that fits comfortably on portrait phone screens (375px wide) with touch-friendly column targets and scales cleanly to desktop screens.
- **FR-014**: System MUST provide visual feedback for disc drops, active turn, column hover/focus preview, and invalid/full-column attempts.
- **FR-015**: System MUST support keyboard play (arrow keys or 1-7 number keys to select/drop) and accessible labels for screen readers and focus states.

### Key Entities

- **GameBoard**: Represents the 7x6 grid state, current active player, move history stack, game status (`in_progress`, `won`, `draw`), and winning cell coordinates when won.
- **Move**: Represents a single disc placement (column index, row index, player identifier).
- **GameMode**: Represents the active play configuration (`local_2p` or `vs_ai`) and selected AI difficulty (`easy`, `medium`, `hard`).
- **SessionScore**: Tracks cumulative round wins for Player 1, Player 2 / Computer, and Draws within the current session.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Players can launch the app and drop their first disc in under 3 seconds with zero setup or login required.
- **SC-002**: 100% of core game rules (gravity, full-column rejection, all 4 win directions, draw at 42 discs, and undo) behave accurately across all test cases with zero illegal state transitions.
- **SC-003**: On mobile viewports (375px width) and desktop viewports (1280px width), the entire board and primary controls remain visible with zero horizontal scrolling.
- **SC-004**: In vs. Computer mode, the computer responds within 1 second on all difficulty levels (Easy, Medium, Hard) so gameplay feels snappy and responsive.
- **SC-005**: Every interactive control (columns, mode selector, difficulty selector, undo, new round, reset scores) is operable via both touch/pointer and keyboard.

## Assumptions

- **No backend or persistence required**: Session scores live in memory for the current browser session (optional local persistence is not required unless added later).
- **No online multiplayer**: "Both" game modes refers to Local 2-Player (same device) and Single-Player vs. Computer AI.
- **Player 1 always starts**: Player 1 (Red) moves first on a new round (in vs. Computer mode, the human is Player 1 and the Computer is Player 2 / Yellow).
- **Undo policy after game over**: Undo is available during an in-progress game and disabled once a round has ended (players start a New Round after a win or draw), keeping session score accounting simple and unambiguous.
