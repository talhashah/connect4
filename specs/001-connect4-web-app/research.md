# Research & Technical Decisions: Connect 4 Mobile-First Web Game

**Feature**: `001-connect4-web-app` | **Date**: 2026-12-11

## 1. Module Architecture (Plain HTML/CSS/JS)

- **Decision**: Use native browser ES Modules (`<script type="module" src="src/main.js">`) with a strict split between `src/engine/` (pure JS, zero DOM/browser globals) and `src/ui/` (DOM rendering, events, animations, keyboard & touch handling).
- **Rationale**: Satisfies Constitution Principle I (*Pure Game Engine First*) and Principle IV (*Simplicity & YAGNI*) with zero build tools or bundlers. Requires serving over HTTP (`python3 -m http.server`) rather than `file://` due to browser CORS rules for ES modules.
- **Alternatives considered**:
  - Single global `<script>` file: Rejected because it mixes DOM and rules logic and makes unit testing harder.
  - Bundler (Vite/Webpack): Rejected because user requested Plain HTML/CSS/JS.

## 2. Zero-Dependency Testing Strategy

- **Decision**: Write pure ES module unit tests for `src/engine/` using standard `assert`-style checks, runnable both in Node.js (`node --test` / test script) and directly in the browser via a lightweight `tests/index.html` runner.
- **Rationale**: Satisfies Constitution Principle II (*Test-Driven Core Logic (NON-NEGOTIABLE)*) without introducing npm packages or a build pipeline.
- **Alternatives considered**:
  - Vitest/Jest: Rejected to keep the project 100% Plain HTML/CSS/JS with zero external dependencies.

## 3. Computer Opponent (AI) Algorithm

- **Decision**: Implement three difficulty levels in `src/engine/ai.js` operating purely on board state:
  - **Easy**: Plays a random valid column (with slight center preference or occasional obvious-win check so it feels natural).
  - **Medium**: Takes an immediate winning move if available, blocks an immediate opponent winning move if available, otherwise prefers center columns with light randomness.
  - **Hard**: Minimax with Alpha-Beta pruning (depth 5–6) + center-column-first move ordering + heuristic window evaluation (scoring 2-in-a-row, 3-in-a-row, and center control).
- **Rationale**: Alpha-Beta pruning with center-first ordering evaluates a 7×6 Connect 4 board at depth 5–6 in <50ms in modern JS, easily meeting `SC-004` (<1 second response including a deliberate ~350ms "thinking" delay in the UI so the human can see their own disc land first).
- **Alternatives considered**:
  - Full-depth solver / bitboard opening book: Overkill for a plain JS web game and violates Simplicity & YAGNI.

## 4. Mobile-First Responsive Layout & Animations

- **Decision**: Use CSS Grid (`grid-template-columns: repeat(7, 1fr)`) inside a fluid container sized with `min(94vw, 460px)` and `100dvh` layout budget, ensuring the header, scoreboard, 7×6 board, and action bar fit on a 375×667 mobile screen without scrolling. Use CSS keyframe animations for disc drops and respect `prefers-reduced-motion: reduce`.
- **Rationale**: Guarantees large touch targets (~46px+ per column on 375px screens), zero horizontal overflow (`SC-003`), and smooth visual feedback (`FR-014`).
- **Alternatives considered**:
  - HTML5 `<canvas>` rendering: Harder to make keyboard-accessible and screen-reader-friendly (`FR-015`) compared to semantic HTML buttons and ARIA live regions.
