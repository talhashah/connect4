# Connect 4 — Built with GitHub SpecKit

Play live on GitHub Pages: **[https://talhashah.github.io/connect4/](https://talhashah.github.io/connect4/)**

A mobile-first Connect 4 browser game built with **Plain HTML/CSS/JS** (native ES Modules, zero runtime or build dependencies) as a hands-on walkthrough of **Spec-Driven Development (SDD)** using [SpecKit](https://github.com/github/spec-kit).

---

## Features

- **Local 2-Player Mode:** Pass-and-play on a standard 7×6 grid with gravity, full-column rejection, win highlighting, and draw detection.
- **Single-Player vs. Computer:** Three difficulty levels—**Easy**, **Medium** (win/block + center preference), and **Hard** (Minimax with Alpha-Beta pruning).
- **Mobile-First & Accessible:** Fits comfortably on portrait phone screens (`375×667`) with zero horizontal scroll, plus full desktop keyboard controls (`ArrowLeft` / `ArrowRight` / `Enter` / `Space` and `1`–`7`).
- **Session Polish:** Round scoreboard (Player 1, Player 2/Computer, Draws), **Undo** (1 move in 2P, human + AI pair in vs. Computer), **New Round**, **Reset Scores**, and smooth disc-drop animations (with `prefers-reduced-motion` support).

---

## How This Project Was Built with SpecKit

SpecKit separates **what** you are building from **how** you build it through structured, reviewable artifacts before writing application code:

| Step | SpecKit Skill | Purpose | Artifact(s) in This Repo |
|------|---------------|---------|-------------------------|
| **0. Init** | `specify init` | Scaffolds templates, scripts, and SpecKit skills | [`.specify/`](.specify/), [`.agents/skills/`](.agents/skills/) |
| **1. Constitution** | `speckit-constitution` | Defines non-negotiable engineering & UX principles (pure game engine, TDD, YAGNI, accessible UX) | [`.specify/memory/constitution.md`](.specify/memory/constitution.md) |
| **2. Specify** | `speckit-specify` | Captures user stories, edge cases, functional requirements (`FR-001`–`FR-015`), and measurable success criteria—tech-agnostic | [`specs/001-connect4-web-app/spec.md`](specs/001-connect4-web-app/spec.md), [`checklists/requirements.md`](specs/001-connect4-web-app/checklists/requirements.md) |
| **3. Plan** | `speckit-plan` | Chooses the Plain HTML/CSS/JS stack, designs the data model, and defines module contracts | [`plan.md`](specs/001-connect4-web-app/plan.md), [`research.md`](specs/001-connect4-web-app/research.md), [`data-model.md`](specs/001-connect4-web-app/data-model.md), [`contracts/engine-api.md`](specs/001-connect4-web-app/contracts/engine-api.md), [`quickstart.md`](specs/001-connect4-web-app/quickstart.md) |
| **4. Tasks** | `speckit-tasks` | Breaks the plan into 23 dependency-ordered, TDD-first tasks (`T001`–`T023`) | [`specs/001-connect4-web-app/tasks.md`](specs/001-connect4-web-app/tasks.md) |
| **5. Implement** | `speckit-implement` | Executes `tasks.md` phase by phase, verifying all 12 engine & AI unit tests pass | [`index.html`](index.html), [`styles/main.css`](styles/main.css), [`src/`](src/), [`tests/`](tests/) |
| **6. CI/CD** | GitHub Actions | Runs unit tests on every PR/push to `main` and deploys static assets to GitHub Pages | [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml) |

All changes after initial setup were delivered via feature branches and Pull Requests to `main`.

---

## Run Locally & Test

Because the app uses native browser ES Modules (`<script type="module">`), serve it over HTTP rather than `file://`:

```bash
python3 -m http.server 8080
```

- **Play the game:** `http://localhost:8080/index.html`
- **Run unit tests in browser:** `http://localhost:8080/tests/index.html`
- **Run unit tests in CLI (Node.js):**

```bash
node --test tests/unit/game.test.mjs tests/unit/ai.test.mjs
```
