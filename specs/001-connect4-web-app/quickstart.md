# Quickstart & Validation Guide: Connect 4 Web App

**Feature**: `001-connect4-web-app` | **Date**: 2026-12-11

## Prerequisites

- Any modern web browser (Chrome, Safari, Firefox, Edge)
- Python 3 (for local static HTTP server, since native ES modules require HTTP rather than `file://`)
- Optional: Node.js (for CLI unit test execution)

## 1. Run Locally

From the repository root:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/` in your browser.

## 2. Run Unit Tests

- **Browser test runner**: Open `http://localhost:8080/tests/index.html` and verify all engine & AI tests pass.
- **CLI test runner** (if Node.js is available): `node --test tests/unit/*.test.mjs`

## 3. End-to-End Validation Scenarios

1. **Local 2-Player (P1)**: Drop discs in alternating columns; verify gravity, full-column rejection feedback, horizontal/vertical/diagonal win highlight, draw at 42 discs, and New Round reset.
2. **vs. Computer (P2)**: Switch to `vs. Computer`, test Easy/Medium/Hard; verify AI responds within 1s, blocks obvious 3-in-a-row on Medium/Hard, and does not move after game over.
3. **Mobile-First & Keyboard (P3)**: Resize browser to `375×667` (portrait phone); verify zero horizontal scroll and comfortable tap targets. On desktop, play using `ArrowLeft`/`ArrowRight`/`Enter` and `1`–`7` keys.
4. **Scoreboard & Undo (P4)**: Complete rounds to verify score increments, test Undo in both modes, and test Reset Scores.
