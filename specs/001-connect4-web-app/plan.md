# Implementation Plan: Connect 4 Mobile-First Web Game

**Branch**: `001-connect4-plan` | **Date**: 2026-12-11 | **Spec**: [spec.md](file:///Users/talha/Developer/SpecKit/connect4/specs/001-connect4-web-app/spec.md)

**Input**: Feature specification from `/specs/001-connect4-web-app/spec.md`

## Summary

Build a mobile-first Connect 4 browser web game using **Plain HTML/CSS/JS** (native ES Modules, zero external dependencies). A pure, UI-agnostic game engine (`src/engine/`) handles the 7×6 grid, gravity, win/draw detection, undo, and 3-tier AI opponent (Easy/Medium/Hard), while `src/ui/` renders a responsive portrait-first board with smooth disc-drop animations, keyboard navigation, session scoreboard, and accessible ARIA feedback.

## Technical Context

**Language/Version**: HTML5, CSS3, Vanilla JavaScript (ES2022+ native ES Modules)
**Primary Dependencies**: None (zero third-party runtime or build dependencies)
**Storage**: In-memory session state (`SessionScore`, `GameState`, `GameModeConfig`)
**Testing**: Zero-dependency unit tests in `tests/unit/` (runnable via `tests/index.html` in browser and `node --test` in CLI) + manual/browser viewport verification
**Target Platform**: Mobile-first modern browsers (375px portrait phones through desktop)
**Project Type**: Static client-side web application
**Performance Goals**: Instant UI interaction (<16ms frame budget); AI response <100ms compute + ~350ms deliberate visual pause (<1s total per `SC-004`)
**Constraints**: Zero horizontal overflow on 375px viewports; no external build step; accessible keyboard + screen-reader support
**Scale/Scope**: Single-page web app, 2 core engine modules (`game.js`, `ai.js`), 1 UI controller/view layer, unit test suite

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Pure Game Engine First**: **PASS** — `src/engine/game.js` and `src/engine/ai.js` contain zero DOM, `window`, or `document` references.
- **II. Test-Driven Core Logic (NON-NEGOTIABLE)**: **PASS** — Unit tests in `tests/unit/` will cover board init, gravity, full-column/out-of-bounds rejection, all 4 win directions, multi-line wins, draw at 42 discs, undo, and AI move validity/blocking before/alongside implementation.
- **III. Deterministic & Fair Play**: **PASS** — `dropDisc` and `undoMove` return new state objects without mutating prior state; invalid moves return `{ ok: false, reason }` without side effects.
- **IV. Simplicity & YAGNI**: **PASS** — Plain HTML/CSS/JS with no frameworks, bundlers, or backend.
- **V. Accessible & Responsive UX**: **PASS** — Mobile-first CSS Grid layout, column hover/focus previews, winning-disc highlights, ARIA live status announcements, and full keyboard controls (`ArrowLeft`/`ArrowRight`/`Enter` + `1–7`).

*Post-Design Re-Check*: All Phase 1 artifacts (`data-model.md`, `contracts/engine-api.md`, `quickstart.md`) preserve strict engine/UI separation and require no constitutional exceptions.

## Project Structure

### Documentation (this feature)

```text
specs/001-connect4-web-app/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── engine-api.md
└── tasks.md             # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
index.html               # Semantic app shell, controls, board container, ARIA live region
styles/
└── main.css             # Mobile-first responsive layout, tokens, grid, drop & win animations
src/
├── main.js              # App bootstrap, state/score orchestration, AI turn scheduling
├── engine/
│   ├── game.js          # Pure 7x6 board state, gravity, win/draw detection, undo
│   └── ai.js            # Easy, Medium, Hard (Minimax + Alpha-Beta) AI opponent
└── ui/
    ├── boardView.js     # Board DOM rendering, column previews, drop/win highlights, keyboard nav
    └── controlsView.js  # Mode/difficulty selectors, scoreboard, New Round, Undo, Reset Scores
tests/
├── index.html           # Browser-based zero-dependency test runner page
└── unit/
    ├── game.test.mjs    # Unit tests for game.js (rules, edge cases, undo)
    └── ai.test.mjs      # Unit tests for ai.js (valid moves, win/block, performance)
```

**Structure Decision**: Single-project static web app at repository root so `python3 -m http.server` serves `index.html` and `tests/index.html` directly with zero build step.

## Complexity Tracking

No constitutional violations; no complexity exceptions required.
