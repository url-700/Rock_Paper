/**
 * Predictive Rock Paper Scissors AI module.
 * - easy:   uniform random every round
 * - medium: 70% random, 30% counter to player's most frequent move
 * - hard:   Markov-style sequence lookup (last-3, then last-2), frequency fallback,
 *           and transparent reasoning strings explaining every choice.
 */
(function (root) {
  "use strict";

  const { MOVES, LOSES_TO, getMoveLabel, formatSequence } = root.RPS.engine;

  function randomMove(rng = Math.random) {
    return MOVES[Math.floor(rng() * MOVES.length)];
  }

  function countMoves(history) {
    const counts = { rock: 0, paper: 0, scissors: 0 };
    for (const move of history) {
      if (counts[move] !== undefined) counts[move] += 1;
    }
    return counts;
  }

  function mostFrequentMove(history) {
    if (!history || history.length === 0) return null;
    const counts = countMoves(history);
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    if (sorted[0][1] === 0) return null;
    if (sorted[0][1] === sorted[1][1]) {
      return { move: null, count: sorted[0][1], tied: true, counts };
    }
    return { move: sorted[0][0], count: sorted[0][1], tied: false, counts };
  }

  function predictNextAfterSequence(history, order) {
    if (!history || history.length <= order) return null;

    const pattern = history.slice(-order);
    const followCounts = { rock: 0, paper: 0, scissors: 0 };
    let matches = 0;

    for (let i = 0; i <= history.length - order - 1; i += 1) {
      let matched = true;
      for (let j = 0; j < order; j += 1) {
        if (history[i + j] !== pattern[j]) {
          matched = false;
          break;
        }
      }
      if (matched) {
        const next = history[i + order];
        if (followCounts[next] !== undefined) {
          followCounts[next] += 1;
          matches += 1;
        }
      }
    }

    if (matches === 0) return null;

    const sorted = Object.entries(followCounts).sort((a, b) => b[1] - a[1]);
    const [predictedMove, topCount] = sorted[0];
    const isTie = sorted[0][1] === sorted[1][1];

    return {
      pattern,
      predictedMove,
      topCount,
      matches,
      isTie,
      order,
      confidence: Math.round((topCount / matches) * 100),
    };
  }

  function chooseAiMove(difficulty, history = [], rng = Math.random) {
    // 1. EASY: Pure random
    if (difficulty === "easy") {
      const move = randomMove(rng);
      return {
        move,
        predictedMove: null,
        strategy: "random",
        confidence: null,
        reason: "Easy mode — chose randomly without reading your history.",
      };
    }

    // 2. MEDIUM: 70% random, 30% counter to most frequent move
    if (difficulty === "medium") {
      const roll = rng();
      const freq = mostFrequentMove(history);
      if (history.length >= 2 && freq && freq.move && roll <= 0.3) {
        const counter = LOSES_TO[freq.move];
        const pct = Math.round((freq.count / history.length) * 100);
        return {
          move: counter,
          predictedMove: freq.move,
          strategy: "frequency",
          confidence: pct,
          reason: `Medium mode read your top move: you played ${getMoveLabel(freq.move)} ${freq.count}/${history.length} times (${pct}%), so I countered with ${getMoveLabel(counter)}.`,
        };
      }
      const move = randomMove(rng);
      return {
        move,
        predictedMove: null,
        strategy: "random",
        confidence: null,
        reason:
          history.length < 2
            ? "Medium mode — gathering early data, so I played randomly."
            : "Medium mode rolled random (70% chance) this round.",
      };
    }

    // 3. HARD: Markov-style predictive AI (last-3 -> last-2 -> frequency -> random)
    if (history.length < 2) {
      const move = randomMove(rng);
      return {
        move,
        predictedMove: null,
        strategy: "warmup",
        confidence: null,
        reason:
          history.length === 0
            ? "Opening round — no history yet, so I played randomly."
            : "Only 1 move recorded so far — learning your pattern, played randomly.",
      };
    }

    // 3a. Try exact last-3 sequence first
    const markov3 = predictNextAfterSequence(history, 3);
    if (markov3 && !markov3.isTie) {
      const counter = LOSES_TO[markov3.predictedMove];
      const allSame = markov3.pattern.every((m) => m === markov3.pattern[0]);
      const timesWord = markov3.matches === 1 ? "time" : "times";
      const desc = allSame
        ? `You played ${getMoveLabel(markov3.pattern[0])} 3 times in a row`
        : `After ${formatSequence(markov3.pattern)}`;
      return {
        move: counter,
        predictedMove: markov3.predictedMove,
        strategy: "markov-3",
        confidence: markov3.confidence,
        reason: `${desc} and followed with ${getMoveLabel(markov3.predictedMove)} (${markov3.topCount}/${markov3.matches} ${timesWord}) — I played ${getMoveLabel(counter)}.`,
      };
    }

    // 3b. Try last-2 sequence next
    const markov2 = predictNextAfterSequence(history, 2);
    if (markov2 && !markov2.isTie) {
      const counter = LOSES_TO[markov2.predictedMove];
      const samePair = markov2.pattern[0] === markov2.pattern[1];
      const timesWord = markov2.matches === 1 ? "time" : "times";
      const desc = samePair
        ? `You played ${getMoveLabel(markov2.pattern[0])} twice in a row`
        : `After ${formatSequence(markov2.pattern)}`;
      return {
        move: counter,
        predictedMove: markov2.predictedMove,
        strategy: "markov-2",
        confidence: markov2.confidence,
        reason: `${desc} and usually pick ${getMoveLabel(markov2.predictedMove)} (${markov2.topCount}/${markov2.matches} ${timesWord}) — I played ${getMoveLabel(counter)}.`,
      };
    }

    // 3c. Fallback to overall most frequent move
    const freq = mostFrequentMove(history);
    if (freq && freq.move) {
      const counter = LOSES_TO[freq.move];
      const pct = Math.round((freq.count / history.length) * 100);
      return {
        move: counter,
        predictedMove: freq.move,
        strategy: "frequency",
        confidence: pct,
        reason: `No repeated sequence yet — ${getMoveLabel(freq.move)} is your most frequent move (${freq.count}/${history.length}, ${pct}%), so I played ${getMoveLabel(counter)}.`,
      };
    }

    // 3d. Fallback when history is completely balanced/tied
    const move = randomMove(rng);
    return {
      move,
      predictedMove: null,
      strategy: "random-fallback",
      confidence: null,
      reason: "Your history is evenly balanced with no repeating habit yet — I played randomly.",
    };
  }

  root.RPS = root.RPS || {};
  root.RPS.ai = {
    randomMove,
    countMoves,
    mostFrequentMove,
    predictNextAfterSequence,
    chooseAiMove,
  };
})(typeof window !== "undefined" ? window : globalThis);
