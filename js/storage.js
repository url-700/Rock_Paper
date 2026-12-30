/**
 * localStorage persistence helpers for Rock Paper Scissors.
 * Uses the exact handbook keys: "rps:stats" and "rps:player".
 */
(function (root) {
  "use strict";

  const STORAGE_KEYS = Object.freeze({
    STATS: "rps:stats",
    PLAYER: "rps:player",
  });

  const MAX_SEQUENCE_LENGTH = 80;
  const MAX_MATCH_HISTORY = 20;

  function createDefaultStats() {
    return {
      games: 0,
      matches: 0,
      matchWins: 0,
      matchLosses: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      streak: 0,
      best: 0,
      moves: { rock: 0, paper: 0, scissors: 0 },
      lastSequence: [],
      hardMode: {
        rounds: 0,
        predictions: 0,
        correct: 0,
        wins: 0,
        losses: 0,
        draws: 0,
      },
      matchHistory: [],
    };
  }

  function createDefaultPlayer() {
    return {
      name: "Player",
      difficulty: "hard",
      bestOf: 5,
      sound: true,
      theme: "light",
    };
  }

  function safeRead(key) {
    try {
      if (!root.localStorage) return null;
      const raw = root.localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function safeWrite(key, value) {
    try {
      if (!root.localStorage) return false;
      root.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function loadStats() {
    const defaults = createDefaultStats();
    const saved = safeRead(STORAGE_KEYS.STATS);
    if (!saved || typeof saved !== "object") return defaults;

    return {
      ...defaults,
      ...saved,
      moves: {
        ...defaults.moves,
        ...(saved.moves && typeof saved.moves === "object" ? saved.moves : {}),
      },
      lastSequence: Array.isArray(saved.lastSequence)
        ? saved.lastSequence.filter((m) => ["rock", "paper", "scissors"].includes(m))
        : [],
      hardMode: {
        ...defaults.hardMode,
        ...(saved.hardMode && typeof saved.hardMode === "object" ? saved.hardMode : {}),
      },
      matchHistory: Array.isArray(saved.matchHistory) ? saved.matchHistory : [],
    };
  }

  function saveStats(stats) {
    return safeWrite(STORAGE_KEYS.STATS, stats);
  }

  function resetStats() {
    const fresh = createDefaultStats();
    saveStats(fresh);
    return fresh;
  }

  function loadPlayer() {
    const defaults = createDefaultPlayer();
    const saved = safeRead(STORAGE_KEYS.PLAYER);
    if (!saved || typeof saved !== "object") return defaults;

    const validDiff = ["easy", "medium", "hard"].includes(saved.difficulty)
      ? saved.difficulty
      : defaults.difficulty;
    const validBestOf = [3, 5, 7].includes(Number(saved.bestOf))
      ? Number(saved.bestOf)
      : defaults.bestOf;
    const cleanName =
      typeof saved.name === "string" && saved.name.trim().length > 0
        ? saved.name.trim().slice(0, 20)
        : defaults.name;

    return {
      name: cleanName,
      difficulty: validDiff,
      bestOf: validBestOf,
      sound: typeof saved.sound === "boolean" ? saved.sound : defaults.sound,
      theme: saved.theme === "dark" ? "dark" : "light",
    };
  }

  function savePlayer(player) {
    const normalized = {
      name: (player.name || "Player").trim().slice(0, 20) || "Player",
      difficulty: ["easy", "medium", "hard"].includes(player.difficulty)
        ? player.difficulty
        : "hard",
      bestOf: [3, 5, 7].includes(Number(player.bestOf)) ? Number(player.bestOf) : 5,
      sound: Boolean(player.sound),
      theme: player.theme === "dark" ? "dark" : "light",
    };
    safeWrite(STORAGE_KEYS.PLAYER, normalized);
    return normalized;
  }

  function recordRound(stats, { playerMove, aiDecision, result, difficulty }) {
    const next = {
      ...stats,
      moves: { ...stats.moves },
      lastSequence: [...stats.lastSequence],
      hardMode: { ...stats.hardMode },
    };

    next.games += 1;
    next.moves[playerMove] = (next.moves[playerMove] || 0) + 1;
    next.lastSequence.push(playerMove);
    if (next.lastSequence.length > MAX_SEQUENCE_LENGTH) {
      next.lastSequence = next.lastSequence.slice(-MAX_SEQUENCE_LENGTH);
    }

    if (result === "win") {
      next.wins += 1;
      next.streak += 1;
      if (next.streak > next.best) next.best = next.streak;
    } else if (result === "loss") {
      next.losses += 1;
      next.streak = 0;
    } else {
      next.draws += 1;
    }

    if (difficulty === "hard") {
      next.hardMode.rounds += 1;
      if (aiDecision.predictedMove) {
        next.hardMode.predictions += 1;
        if (aiDecision.predictedMove === playerMove) {
          next.hardMode.correct += 1;
        }
      }
      if (result === "loss") next.hardMode.wins += 1;
      else if (result === "win") next.hardMode.losses += 1;
      else next.hardMode.draws += 1;
    }

    saveStats(next);
    return next;
  }

  function recordMatch(stats, matchSummary) {
    const next = {
      ...stats,
      matches: (stats.matches || 0) + 1,
      matchWins: (stats.matchWins || 0) + (matchSummary.winner === "player" ? 1 : 0),
      matchLosses: (stats.matchLosses || 0) + (matchSummary.winner === "ai" ? 1 : 0),
      matchHistory: [matchSummary, ...(stats.matchHistory || [])].slice(0, MAX_MATCH_HISTORY),
    };
    saveStats(next);
    return next;
  }

  function computeSummary(stats) {
    const decided = stats.wins + stats.losses;
    const winRate = stats.games > 0 ? Math.round((stats.wins / stats.games) * 100) : 0;
    const decisiveWinRate = decided > 0 ? Math.round((stats.wins / decided) * 100) : 0;

    const moveEntries = Object.entries(stats.moves);
    const totalMoves = moveEntries.reduce((sum, [, count]) => sum + count, 0);
    moveEntries.sort((a, b) => b[1] - a[1]);

    const favouriteMove =
      totalMoves > 0 && moveEntries[0][1] > 0 ? moveEntries[0][0] : null;

    const hardPredictionAccuracy =
      stats.hardMode.predictions > 0
        ? Math.round((stats.hardMode.correct / stats.hardMode.predictions) * 100)
        : null;

    const hardDecided = stats.hardMode.wins + stats.hardMode.losses;
    const hardAiWinRate =
      hardDecided > 0 ? Math.round((stats.hardMode.wins / hardDecided) * 100) : null;

    return {
      winRate,
      decisiveWinRate,
      totalMoves,
      favouriteMove,
      hardPredictionAccuracy,
      hardAiWinRate,
    };
  }

  root.RPS = root.RPS || {};
  root.RPS.storage = {
    STORAGE_KEYS,
    createDefaultStats,
    createDefaultPlayer,
    loadStats,
    saveStats,
    resetStats,
    loadPlayer,
    savePlayer,
    recordRound,
    recordMatch,
    computeSummary,
  };
})(typeof window !== "undefined" ? window : globalThis);
