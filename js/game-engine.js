/**
 * Core Rock Paper Scissors rules, match state helpers, and rule metadata.
 * Exposed via window.RPS.engine (works on both file:// and HTTP servers).
 */
(function (root) {
  "use strict";

  const MOVES = ["rock", "paper", "scissors"];

  /** Key beats value. */
  const BEATS = Object.freeze({
    rock: "scissors",
    paper: "rock",
    scissors: "paper",
  });

  /** Value beats key (counter lookup). */
  const LOSES_TO = Object.freeze({
    rock: "paper",
    paper: "scissors",
    scissors: "rock",
  });

  const MOVE_META = Object.freeze({
    rock: { label: "Rock", key: "R", beatsText: "Crushes Scissors" },
    paper: { label: "Paper", key: "P", beatsText: "Covers Rock" },
    scissors: { label: "Scissors", key: "S", beatsText: "Cuts Paper" },
  });

  function outcome(playerMove, aiMove) {
    if (!MOVES.includes(playerMove) || !MOVES.includes(aiMove)) {
      throw new Error(`Invalid move(s): player=${playerMove}, ai=${aiMove}`);
    }
    if (playerMove === aiMove) return "draw";
    return BEATS[playerMove] === aiMove ? "win" : "loss";
  }

  function explainOutcome(playerMove, aiMove, result) {
    const p = MOVE_META[playerMove].label;
    const a = MOVE_META[aiMove].label;
    if (result === "draw") {
      return `Both threw ${p}. Deadlock — no point awarded.`;
    }
    if (result === "win") {
      return `${p} ${MOVE_META[playerMove].beatsText.toLowerCase().replace(MOVE_META[aiMove].label.toLowerCase(), a)}.`;
    }
    return `${a} ${MOVE_META[aiMove].beatsText.toLowerCase().replace(MOVE_META[playerMove].label.toLowerCase(), p)}.`;
  }

  function winsNeeded(bestOf) {
    const valid = [3, 5, 7].includes(Number(bestOf)) ? Number(bestOf) : 5;
    return Math.floor(valid / 2) + 1;
  }

  function isMatchOver(match) {
    const target = winsNeeded(match.bestOf);
    return match.score.player >= target || match.score.ai >= target;
  }

  function createMatchState({ difficulty = "hard", bestOf = 5 } = {}) {
    const normalizedBestOf = [3, 5, 7].includes(Number(bestOf)) ? Number(bestOf) : 5;
    return {
      difficulty,
      bestOf: normalizedBestOf,
      targetWins: winsNeeded(normalizedBestOf),
      round: 0,
      score: { player: 0, ai: 0, draws: 0 },
      rounds: [],
      startedAt: Date.now(),
      finished: false,
      winner: null,
    };
  }

  function getMoveLabel(move) {
    return MOVE_META[move]?.label ?? String(move);
  }

  function formatSequence(seq) {
    return seq.map(getMoveLabel).join(" → ");
  }

  root.RPS = root.RPS || {};
  root.RPS.engine = {
    MOVES,
    BEATS,
    LOSES_TO,
    MOVE_META,
    outcome,
    explainOutcome,
    winsNeeded,
    isMatchOver,
    createMatchState,
    getMoveLabel,
    formatSequence,
  };
})(typeof window !== "undefined" ? window : globalThis);
