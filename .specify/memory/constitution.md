<!--
Sync Impact Report
- Version change: template -> 1.0.0 (initial ratification)
- Modified principles:
  - [PRINCIPLE_1_NAME] -> I. Pure Game Engine First
  - [PRINCIPLE_2_NAME] -> II. Test-Driven Core Logic (NON-NEGOTIABLE)
  - [PRINCIPLE_3_NAME] -> III. Deterministic & Fair Play
  - [PRINCIPLE_4_NAME] -> IV. Simplicity & YAGNI
  - [PRINCIPLE_5_NAME] -> V. Accessible & Responsive UX
- Added sections: Technical & Quality Constraints, Development Workflow, Governance
- Removed sections: None
- Follow-up TODOs: None
-->

# Connect 4 Constitution

## Core Principles

### I. Pure Game Engine First
Game rules, board state, move validation, win/draw detection, and any computer-opponent
logic MUST live in a self-contained, UI-agnostic core module with zero UI or I/O
dependencies. Separating the engine from presentation ensures deterministic behavior
and allows the same ruleset to power any interface (web, CLI, or tests).

### II. Test-Driven Core Logic (NON-NEGOTIABLE)
Every game rule—including 7x6 board initialization, gravity-based disc placement,
full-column rejection, turn alternation, horizontal/vertical/diagonal 4-in-a-row
detection, draw detection, and game reset—MUST be covered by automated unit tests.
Tests MUST be written and verified to fail before or alongside implementation, and all
tests MUST pass before any task is marked complete.

### III. Deterministic & Fair Play
All game state transitions MUST be deterministic and cleanly encapsulated. Invalid
moves (such as out-of-bounds columns, full columns, or moves after game over) MUST
be rejected without mutating board state or advancing the turn.

### IV. Simplicity & YAGNI
Build the simplest architecture that satisfies the approved specification. Avoid
premature abstractions, unnecessary third-party dependencies, or speculative features
not explicitly required by `spec.md`.

### V. Accessible & Responsive UX
The interface MUST clearly communicate the 7x6 board state, current player turn,
invalid-move feedback, and win/draw outcomes (including identifying the winning
four-in-a-row when won), and MUST allow starting a new game cleanly at any time.

## Technical & Quality Constraints

- Technology stack decisions belong in `plan.md`, not here, so the constitution
  remains focused on enduring quality standards.
- Code MUST be modular, readable, and free of dead code or unused dependencies.
- All automated tests—and any configured linter or type checker—MUST pass before
  completing an implementation phase.

## Development Workflow

- Follow the Spec-Driven Development cycle: Constitution -> Specify -> Plan -> Tasks -> Implement.
- Every implemented feature MUST trace back to an approved `spec.md` and `tasks.md`.
- Any necessary exception to a constitutional principle MUST be explicitly documented
  and justified in `plan.md` before implementation.

## Governance

This constitution supersedes ad-hoc practices for the Connect 4 project. Amendments
require updating this file, bumping the semantic version (`MAJOR` for removing or
redefining principles, `MINOR` for adding principles or material guidance, `PATCH`
for clarifications), and updating the `Last Amended` date. All plans and task lists
MUST verify compliance with these principles.

**Version**: 1.0.0 | **Ratified**: 2026-12-11 | **Last Amended**: 2026-12-11
