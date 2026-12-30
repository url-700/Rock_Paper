/**
 * Crisp custom inline SVG illustrations for Rock, Paper, and Scissors.
 * Vector artwork renders sharply at any DPI and stays completely offline.
 */
(function (root) {
  "use strict";

  const HAND_SVGS = Object.freeze({
    rock: `<svg class="hand-svg hand-rock" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path d="M22 44V31a5 5 0 0 1 10 0v5m0-6v-3a5 5 0 0 1 10 0v8m0-5a5 5 0 0 1 10 0v7m0-3a4.5 4.5 0 0 1 9 0v14c0 12-8.5 21-20 21-9.5 0-17-6-19-15.5l-1.5-8.5a4.8 4.8 0 0 1 4.7-5.6c2.2 0 4.1 1.4 4.7 3.5" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M32 36v5m10-6v6m10-4v5M21 44c3.5-2.2 8.2-2.2 12 .5 2.4 1.6 3.5 4.5 2.8 7.5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    paper: `<svg class="hand-svg hand-paper" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path d="M24 44V20a4 4 0 0 1 8 0v17m0-17V14a4 4 0 0 1 8 0v23m0-19v-2a4 4 0 0 1 8 0v21m0-15a4 4 0 0 1 8 0v24c0 12.5-8 22-19 22-8.5 0-15.2-5-18.3-12.5l-5-11.2a4.3 4.3 0 0 1 7.6-4L24 48" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    scissors: `<svg class="hand-svg hand-scissors" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path d="M30 43L19.5 16.5a4.5 4.5 0 0 1 8.3-3.4L39 39m0-2l7.5-24a4.5 4.5 0 0 1 8.6 2.7L47 41m2-1a4.5 4.5 0 0 1 8.5 2v4m-8-2a4.5 4.5 0 0 1 9 .5v8C58.5 64 50 71 39.5 71 29.5 71 22 63.5 22 53V42a4.5 4.5 0 0 1 9 0v6" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M31 48c3.2-2.5 8.5-2.5 12 0" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
    </svg>`,

    ready: `<svg class="hand-svg hand-ready" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <path d="M22 44V31a5 5 0 0 1 10 0v5m0-6v-3a5 5 0 0 1 10 0v8m0-5a5 5 0 0 1 10 0v7m0-3a4.5 4.5 0 0 1 9 0v14c0 12-8.5 21-20 21-9.5 0-17-6-19-15.5l-1.5-8.5a4.8 4.8 0 0 1 4.7-5.6c2.2 0 4.1 1.4 4.7 3.5" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M32 36v5m10-6v6m10-4v5M21 44c3.5-2.2 8.2-2.2 12 .5 2.4 1.6 3.5 4.5 2.8 7.5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  });

  function getHandSvg(move) {
    return HAND_SVGS[move] ?? HAND_SVGS.ready;
  }

  root.RPS = root.RPS || {};
  root.RPS.icons = { HAND_SVGS, getHandSvg };
})(typeof window !== "undefined" ? window : globalThis);
