# Rock Paper Scissors — Predictive AI Arena

> Individual Web Development Project | B.Sc. Computer Science · Batch 2025–28 · Semester III  
> KG College of Arts and Science (KGCAS)

| Field | Details |
|---|---|
| **Student Name** | LITHEESH N |
| **Roll No.** | 25BCS230 |
| **Trainer In-Charge** | Ms. Gowri |
| **Project Title** | 30 · Rock Paper Scissors |

## Live Demo

- **Netlify (Primary):** `https://<your-netlify-site>.netlify.app` *(update after deploying)*
- **Vercel (Backup):** `https://<your-vercel-site>.vercel.app` *(update after deploying)*
- **GitHub Repository:** `https://github.com/url-700/Rock_Paper-`
- **GitHub Pages:** `https://url-700.github.io/Rock_Paper-/` *(enable Pages in repo Settings → Pages)*

## Problem Statement

Most beginner Rock Paper Scissors web apps rely purely on `Math.random()`, lose scores on refresh, and never explain why the computer chose its move. This project gives players a polished, mobile-first arena against three honest AI tiers—including a Markov-style Hard AI that learns from move sequences and explains every decision—paired with persistent local statistics.

## Features

- [x] **Three Honest AI Difficulties:**
  - **Easy:** uniform random selection every round.
  - **Medium:** 70% random, 30% counter to your most frequent move.
  - **Hard:** Markov-style sequence lookup (last-3 sequence first, then last-2 sequence, then frequency fallback / random when data is thin).
- [x] **Best-of-3 / Best-of-5 / Best-of-7 Match Structure** with target-win pips, round counter, and match-end summary modal.
- [x] **Three-Count Reveal Animation** (`Rock… Paper… Scissors!`) where the outcome is computed **before** animating and respects `prefers-reduced-motion`.
- [x] **Transparent Round Log** showing player move, AI move, outcome, and exact AI reasoning for every round.
- [x] **Persistent Local Statistics (`localStorage`)** under `rps:stats` and `rps:player`: total rounds, wins/losses/draws, win %, favourite move, current & longest win streak, move distribution bars, Hard AI prediction accuracy, and recent match history.
- [x] **Safe Two-Step Reset Stats** button on the Statistics page.
- [x] **Player Name Entry, Keyboard Controls** (`R`/`P`/`S` to select, `Enter` to confirm or play again, `Esc` to cancel/close), **Web Audio Sound Toggle**, and **Light/Dark Theme Toggle**.
- [x] **Accessibility:** semantic HTML5 landmarks, skip link, keyboard focus rings, high-contrast palettes (≥ 4.5:1), and `aria-live="polite"` result announcements.
- [x] **Stretch Goal Included:** downloadable PNG Match Summary Card generated with HTML5 Canvas.

## Tech Stack

- **HTML5** (semantic layout, ARIA live regions, inline SVG artwork)
- **CSS3** (custom properties/design tokens, Grid, Flexbox, animations, dark mode, mobile-first media queries)
- **Vanilla JavaScript (ES6)** (modular IIFE namespace `window.RPS` for engine, predictive AI, DOM UI, storage helpers)
- **Browser APIs:** `localStorage`, Web Audio API (zero external audio files), Canvas API (match summary PNG export)
- **External frameworks / libraries:** None (100% vanilla)

## Folder Structure

```text
rock-paper-scissors/
├── index.html               # Main Arena screen
├── pages/
│   ├── stats.html           # Lifetime statistics, move bars, Hard AI accuracy, history
├── css/
│   ├── style.css            # Design system tokens & mobile-first base styles
│   └── responsive.css       # Media queries only (768px, 1024px, 1440px, reduced motion)
├── js/
│   ├── app.js               # Arena entry point, state controller, keyboard controls
│   ├── game-engine.js       # Pure rules (BEATS/LOSES_TO), outcome, match state helpers
│   ├── ai.js                # Easy / Medium / Hard Markov predictive AI + reasoning
│   ├── storage.js           # localStorage helpers for rps:stats and rps:player
│   ├── ui.js                # DOM rendering, 3-count animation, modal, Canvas card export
│   ├── sound.js             # Zero-dependency Web Audio API tone synthesizer
│   ├── icons.js             # Custom inline SVG hand illustrations
│   └── stats-page.js        # Controller for pages/stats.html
├── assets/
│   ├── icons/favicon.svg    # App icon & header logo
│   ├── images/              # Screenshots for README (add after deploying)
│   └── fonts/               # Reserved (uses offline system font stack)
├── data/
│   └── seed.json            # Move, difficulty, and format metadata
├── docs/
│   └── proposal.md          # 1-page project proposal
├── .gitignore
├── netlify.toml
├── vercel.json
└── README.md
```

## How to Run Locally

1. Open `index.html` directly in any browser (double-click it) **or** open the `rock-paper-scissors/` folder in **VS Code** and right-click `index.html` → **Open with Live Server**.
2. Play with mouse/touch by clicking **Rock**, **Paper**, or **Scissors**, or use keyboard keys **`R`**, **`P`**, **`S`** to select and **`Enter`** to confirm.

## Screenshots

*(Add screenshots after capturing in Chrome DevTools / live URL:)*

| Arena (Desktop) | Statistics | Mobile (375px) |
|---|---|---|
| `assets/images/arena-desktop.png` | `assets/images/stats-page.png` | `assets/images/arena-mobile.png` |

## Testing Summary

- **All 9 move combinations:** Verified against `BEATS` and `LOSES_TO` lookup tables.
- **Match formats:** Verified Bo3 (first to 2), Bo5 (first to 3), and Bo7 (first to 4) end conditions.
- **Hard AI accuracy:**
  - Against a scripted always-Rock player (40 rounds): **39/40 AI wins (97.5%)**, **38/38 predictions correct**.
  - Against a scripted R → P → S cycle player (45 rounds): **42/45 AI wins (93.3%)**.
- **Medium AI mix:** ~31.4% frequency-counter throws over 2,000 simulated rounds (target 30%).
- **Persistence & Reset:** Verified `rps:stats`, `rps:player`, match history, and full reset clearing.

## API Used

No external API is required. The game runs completely offline using browser-native APIs (`localStorage`, Web Audio API, and Canvas API).

## Known Limitations

- Statistics and match history are stored in the browser's `localStorage` and do not sync across different devices or browsers.
- Scripts use classic `defer` loading under the `window.RPS` namespace so the project works directly via `file://` as well as on GitHub Pages, Netlify, and Vercel.

## AI Tool Usage Declaration

AI assistance was used to scaffold and structure the vanilla HTML5, CSS3, and ES6 JavaScript modules, refine the CSS design tokens and responsive layout, and verify the game logic with automated Node.js tests. All code is modular, commented, and ready to explain during viva.

## Acknowledgements

- MDN Web Docs — HTML5 Semantics, CSS Grid/Flexbox, Web Audio API, Canvas API, `localStorage`
- KGCAS Web Development Project Handbook (2025 Batch, Semester III)
