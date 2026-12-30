# Project Proposal — Rock Paper Scissors

- **Student Name:** LITHEESH N (`25BCS230`)
- **Trainer In-Charge:** Ms. Gowri
- **Programme / Batch:** B.Sc. Computer Science · 2025 Batch · Semester III
- **Tech Stack:** HTML5, CSS3, Vanilla JavaScript (ES6 Modules), `localStorage`, Web Audio API, Canvas API

## 1. Problem Statement

Most beginner Rock Paper Scissors web apps rely purely on `Math.random()`, have no match structure, reset scores on refresh, and offer no transparency into how the computer chooses moves. Players need a polished, responsive game with a genuinely predictive AI opponent that explains its reasoning and tracks honest performance statistics offline.

## 2. Target User

Students, casual players, and evaluators exploring browser-based game logic, predictive pattern recognition, and accessible frontend engineering on both mobile (375px) and desktop (1440px) screens.

## 3. Feature Scope

### Must-Have Features
1. Three honest difficulty modes: **Easy** (random), **Medium** (70% random / 30% frequency counter), **Hard** (Markov-style last-3 / last-2 sequence prediction with fallback).
2. Best-of-3 / Best-of-5 / Best-of-7 match structure with live round counter, target score pips, and match-end summary.
3. Three-count reveal animation (`Rock… Paper… Scissors!`) where the outcome is computed **before** animating.
4. Transparent round log displaying player move, AI move, outcome, and exact AI reasoning.
5. Persistent local statistics (`rps:stats` and `rps:player`) including win %, move distribution, streaks, and Hard-mode AI prediction accuracy, plus safe stat reset.
6. Player name entry, keyboard controls (`R`/`P`/`S` to select, `Enter` to confirm), Web Audio sound toggle, and dark/light theme.
7. Accessible result announcements via `aria-live="polite"`, semantic HTML5 landmarks, and keyboard focus states.

### Good-to-Have / Stretch Features Included
- Dedicated **Stats** page (`pages/stats.html`) with visual move-frequency bars and match history.
- Downloadable PNG match summary card rendered via HTML5 Canvas.

### Out of Scope
- Online multiplayer, backend servers, user accounts, or external databases.

## 4. Pages / Screens

| Page | Path | Purpose |
|---|---|---|
| Arena (Play) | `index.html` | Main game stage, controls, animated reveal, round log, match-end modal |
| Statistics | `pages/stats.html` | Lifetime stats, Hard-mode AI accuracy, move distribution, match history, reset |

## 5. Data Model (`localStorage`)

- **`rps:stats`**: `{ games, wins, losses, draws, streak, best, moves: { rock, paper, scissors }, lastSequence: [], hardMode: { rounds, predictions, correct, wins, losses, draws }, matchHistory: [] }`
- **`rps:player`**: `{ name, difficulty, bestOf, sound, theme }`

## 6. Risks & Mitigations

- **Swapped rule mapping bug:** Mitigated with an automated unit test verifying all 9 move combinations.
- **Animation desync / double clicks:** Mitigated by computing outcome before animation and locking input during the 3-count reveal.
- **Stale stats during demos:** Mitigated with a two-step Reset Stats action on the Stats page.
