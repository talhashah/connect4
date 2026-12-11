# Tasks: Connect 4 Mobile-First Web Game

**Input**: Design documents from `/specs/001-connect4-web-app/`
**Prerequisites**: [plan.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/plan.md), [spec.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/spec.md), [research.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/research.md), [data-model.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/data-model.md), [engine-api.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/contracts/engine-api.md)

**Tests**: Included as **mandatory** per Constitution Principle II (*Test-Driven Core Logic (NON-NEGOTIABLE)*). Unit tests for `src/engine/` MUST be written and verified to fail before implementation.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`, `US4`)
- Exact file paths are included in every task description.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create repository directory structure, semantic HTML shell, and zero-dependency browser test runner.

- [X] T001 Create project directories (`styles/`, `src/engine/`, `src/ui/`, `tests/unit/`) at repository root per [plan.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/plan.md)
- [X] T002 [P] Create semantic HTML5 app shell with header, status/scoreboard placeholders, board container, controls bar, and ARIA live region in `index.html`
- [X] T003 [P] Create zero-dependency browser ES module test runner page and lightweight `assert` helper in `tests/index.html`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core styling tokens and pure game constants/state factory required by all user stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T004 [P] Define CSS custom properties (colors, disc themes, spacing, radii) and base reset/typography in `styles/main.css`
- [X] T005 [P] Define board constants (`ROWS = 6`, `COLS = 7`, `WIN_LENGTH = 4`, `PLAYER_1`, `PLAYER_2`, `EMPTY`) and `createGameState()` initializing `GameBoard.grid`, `GameBoard.currentPlayer`, `GameBoard.status`, `GameBoard.winner`, `GameBoard.winningCells`, and `GameBoard.moveHistory` per [data-model.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/data-model.md) in `src/engine/game.js`

**Checkpoint**: Foundation ready — user story implementation can now begin.

---

## Phase 3: User Story 1 - Local 2-Player Connect 4 Match (Priority: P1) 🎯 MVP

**Goal**: Two players share a device to play a complete 7×6 Connect 4 match with gravity, full-column rejection, win/draw detection, winning-discs highlight, and New Round reset.

**Independent Test**: Open `index.html` over HTTP, play a full 2-player game testing gravity, full-column feedback, horizontal/vertical/diagonal wins, draw at 42 discs, and New Round; verify all `tests/unit/game.test.mjs` cases pass.

### Tests for User Story 1 (Mandatory per Constitution Principle II)

> **NOTE: Write these tests FIRST and verify they FAIL before implementing `src/engine/game.js` transitions.**

- [X] T006 [US1] Write failing unit tests for `createGameState`, `getAvailableRow`, `getValidColumns`, and `dropDisc` (gravity, `Move.row`/`Move.col`/`Move.player`, full-column & out-of-bounds rejection, horizontal/vertical/diagonal/multi-line wins, `GameBoard.winningCells`, and 42-disc draw) in `tests/unit/game.test.mjs`

### Implementation for User Story 1

- [X] T007 [US1] Implement `getAvailableRow(grid, col)`, `getValidColumns(state)`, and pure `dropDisc(state, col)` (updating `GameBoard.grid`, `GameBoard.currentPlayer`, `GameBoard.status`, `GameBoard.winner`, `GameBoard.winningCells`, `GameBoard.moveHistory` per [data-model.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/data-model.md) and [engine-api.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/contracts/engine-api.md)) in `src/engine/game.js`
- [X] T008 [P] [US1] Implement `BoardView` rendering the 7×6 grid, disc colors, winning-cell highlights, and full-column rejection feedback in `src/ui/boardView.js`
- [X] T009 [US1] Implement Local 2-Player game loop, turn banner updates, and New Round button wiring in `src/main.js`

**Checkpoint**: User Story 1 (MVP) is fully playable and independently testable.

---

## Phase 4: User Story 2 - Single-Player vs. Computer Opponent (Priority: P2)

**Goal**: Solo players can switch to `vs. Computer` mode with Easy, Medium, and Hard difficulties, with a natural thinking pause and strict turn/game-over guards.

**Independent Test**: Switch to `vs. Computer` on Easy, Medium, and Hard; verify AI plays legal moves within 1 second, prioritizes winning/blocking on Medium/Hard, and never moves after game over; verify `tests/unit/ai.test.mjs` passes.

### Tests for User Story 2 (Mandatory per Constitution Principle II)

> **NOTE: Write these tests FIRST and verify they FAIL before implementing `src/engine/ai.js`.**

- [X] T010 [US2] Write failing unit tests for `chooseAiMove(state, difficulty)` covering valid column output, immediate win detection, immediate threat blocking on `medium` and `hard`, state immutability, and `<100ms` Hard-mode execution in `tests/unit/ai.test.mjs`

### Implementation for User Story 2

- [X] T011 [US2] Implement `chooseAiMove(state, difficulty)` supporting `GameModeConfig.difficulty` (`easy`, `medium`, `hard` with Minimax + Alpha-Beta pruning and center-first ordering) per [data-model.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/data-model.md) and [engine-api.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/contracts/engine-api.md) in `src/engine/ai.js`
- [X] T012 [P] [US2] Implement mode (`GameModeConfig.mode`: `local_2p` / `vs_ai`) and difficulty (`GameModeConfig.difficulty`) selector UI in `src/ui/controlsView.js`
- [X] T013 [US2] Integrate AI turn scheduling (~350ms thinking delay, input locking during AI turn, clean cancellation on New Round/mode switch) in `src/main.js`

**Checkpoint**: User Stories 1 and 2 both work independently and pass all engine/AI unit tests.

---

## Phase 5: User Story 3 - Mobile-First Touch & Responsive Layout (Priority: P3)

**Goal**: Deliver a mobile-first portrait layout that fits 375×667 screens with zero horizontal overflow and comfortable thumb targets, plus full desktop keyboard navigation.

**Independent Test**: Inspect and play at `375×667` (zero horizontal scroll, comfortable column tap targets) and `1280×800` using `ArrowLeft`/`ArrowRight`/`Enter` and `1`–`7` keys.

### Implementation for User Story 3

- [X] T014 [P] [US3] Build mobile-first responsive CSS Grid layout (`100dvh` budget, `min(94vw, 460px)` board width, 44px+ touch targets, desktop media query scaling, focus-visible rings) in `styles/main.css`
- [X] T015 [US3] Add column hover/focus preview disc, keyboard controls (`ArrowLeft`, `ArrowRight`, `Enter`/`Space`, `1`–`7`), and screen-reader ARIA labels/live announcements in `src/ui/boardView.js` and `index.html`

**Checkpoint**: Mobile portrait and desktop keyboard experiences are both smooth and accessible.

---

## Phase 6: User Story 4 - Session Scoreboard, Undo & Visual Polish (Priority: P4)

**Goal**: Track session wins/draws (`SessionScore`), support Undo in both modes, and add smooth disc-drop animations with `prefers-reduced-motion` support.

**Independent Test**: Play multiple rounds to verify scoreboard increments, test Undo in `local_2p` (1 move) and `vs_ai` (2 moves), test Reset Scores, and verify smooth drop animations.

### Tests for User Story 4 (Mandatory per Constitution Principle II)

- [X] T016 [US4] Write failing unit tests for `canUndo(state, mode)` and `undoMove(state, count)` (1 move in `local_2p`, 2 moves in `vs_ai`, disabled when empty or when `GameBoard.status !== 'in_progress'`) in `tests/unit/game.test.mjs`

### Implementation for User Story 4

- [X] T017 [US4] Implement `canUndo(state, mode)` and pure `undoMove(state, count)` per [engine-api.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/contracts/engine-api.md) in `src/engine/game.js`
- [X] T018 [P] [US4] Add session scoreboard (`SessionScore.player1`, `SessionScore.player2`, `SessionScore.draws` per [data-model.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/data-model.md)), Undo button, and Reset Scores button in `src/ui/controlsView.js`
- [X] T019 [P] [US4] Add CSS keyframe disc-drop animation and `@media (prefers-reduced-motion: reduce)` fallback in `styles/main.css` and trigger drop animation on newly placed `Move` in `src/ui/boardView.js`
- [X] T020 [US4] Wire `SessionScore` updates on win/draw, Undo action, and Reset Scores action in `src/main.js`

**Checkpoint**: All 4 user stories are complete and independently testable.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final edge-case hardening, code quality review, and end-to-end verification.

- [X] T021 Verify rapid double-tap/click input locking during disc-drop animation and mid-game mode-switch reset behavior in `src/main.js`
- [X] T022 Run full unit test suite (`tests/index.html` via `python3 -m http.server 8080` or `node --test tests/unit/*.test.mjs`) and verify 100% pass rate
- [X] T023 Execute all scenarios in [quickstart.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/quickstart.md) across mobile (`375×667`) and desktop (`1280×800`) viewports

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories.
- **User Story 1 (Phase 3 — P1 MVP)**: Depends on Phase 2.
- **User Story 2 (Phase 4 — P2)**: Depends on Phase 3 (`src/engine/game.js` and `src/main.js`).
- **User Story 3 (Phase 5 — P3)**: Depends on Phase 3 (`styles/main.css`, `src/ui/boardView.js`); can run in parallel with Phase 4.
- **User Story 4 (Phase 6 — P4)**: Depends on Phase 3 & Phase 4 (`undoMove` + `SessionScore` across both modes).
- **Polish (Phase 7)**: Depends on Phases 3–6.

### Parallel Opportunities

- `T002` and `T003` can run in parallel.
- `T004` and `T005` can run in parallel.
- Within US1: `T008` (`boardView.js`) can be developed in parallel with `T007` (`game.js`) against [engine-api.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/contracts/engine-api.md).
- Within US2: `T012` (`controlsView.js`) can run in parallel with `T011` (`ai.js`).
- `T014` (`styles/main.css`) and `T018`/`T019` touch distinct files when sequenced cleanly.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup) + Phase 2 (Foundational).
2. Complete Phase 3 (User Story 1: tests → engine → UI).
3. **STOP and VALIDATE**: Verify Local 2-Player Connect 4 works end-to-end and all `game.test.mjs` tests pass.

### Incremental Delivery

1. Setup + Foundational → Foundation ready.
2. US1 → Local 2-Player MVP ready.
3. US2 → Single-Player vs. AI (Easy/Medium/Hard) added.
4. US3 → Mobile-first 375px layout + keyboard navigation polished.
5. US4 → Scoreboard, Undo, and drop animations added.
6. Polish → Full test suite + quickstart validation.
