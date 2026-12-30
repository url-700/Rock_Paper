/**
 * Entry point / controller for the Rock Paper Scissors Arena (index.html).
 * Enforces: compute AI move + round outcome BEFORE running the 3-count animation.
 */
(function (root) {
  "use strict";

  const { outcome, createMatchState, isMatchOver } = root.RPS.engine;
  const { chooseAiMove } = root.RPS.ai;
  const { loadPlayer, savePlayer, loadStats, recordRound, recordMatch } = root.RPS.storage;
  const { setSoundEnabled, sfx } = root.RPS.sound;
  const {
    mountChoiceIcons,
    applyTheme,
    applySoundToggle,
    renderControls,
    renderScoreboard,
    renderIdleStage,
    renderSelectedMove,
    setControlsDisabled,
    playCountdownAnimation,
    renderRoundReveal,
    renderRoundLog,
    renderQuickStats,
    showMatchModal,
    hideMatchModal,
    downloadMatchCard,
  } = root.RPS.ui;

  const KEY_TO_MOVE = {
    r: "rock",
    p: "paper",
    s: "scissors",
  };

  let player = loadPlayer();
  let stats = loadStats();
  let match = createMatchState({
    difficulty: player.difficulty,
    bestOf: player.bestOf,
  });
  let selectedMove = null;
  let isAnimating = false;
  let lastCompletedMatch = null;

  function startFreshMatch() {
    match = createMatchState({
      difficulty: player.difficulty,
      bestOf: player.bestOf,
    });
    selectedMove = null;
    lastCompletedMatch = null;
    hideMatchModal();
    renderSelectedMove(null);
    renderScoreboard(player, match);
    renderIdleStage(match);
    renderRoundLog(match.rounds);
    setControlsDisabled(false);
  }

  async function playRound(playerMove) {
    if (isAnimating || match.finished) return;

    isAnimating = true;
    selectedMove = null;
    renderSelectedMove(null);
    setControlsDisabled(true);

    // STEP 1: Decide outcome BEFORE animating (using history prior to this move)
    const aiDecision = chooseAiMove(match.difficulty, stats.lastSequence);
    const result = outcome(playerMove, aiDecision.move);

    // STEP 2: Run animated 3-count reveal
    await playCountdownAnimation((step) => sfx.tick(step));

    // STEP 3: Update state and persist
    match.round += 1;
    if (result === "win") match.score.player += 1;
    else if (result === "loss") match.score.ai += 1;
    else match.score.draws += 1;

    match.rounds.push({
      round: match.round,
      playerMove,
      aiMove: aiDecision.move,
      predictedMove: aiDecision.predictedMove,
      strategy: aiDecision.strategy,
      reason: aiDecision.reason,
      result,
    });

    stats = recordRound(stats, {
      playerMove,
      aiDecision,
      result,
      difficulty: match.difficulty,
    });

    // STEP 4: Render reveal + scoreboard + round log + quick stats
    renderRoundReveal({ playerMove, aiDecision, result });
    renderScoreboard(player, match);
    renderRoundLog(match.rounds);
    renderQuickStats(stats);

    if (result === "win") sfx.win();
    else if (result === "loss") sfx.loss();
    else sfx.draw();

    // STEP 5: Check match end
    if (isMatchOver(match)) {
      match.finished = true;
      match.winner = match.score.player > match.score.ai ? "player" : "ai";
      lastCompletedMatch = match;

      stats = recordMatch(stats, {
        id: `m-${Date.now()}`,
        date: new Date().toISOString(),
        playerName: player.name,
        difficulty: match.difficulty,
        bestOf: match.bestOf,
        playerScore: match.score.player,
        aiScore: match.score.ai,
        draws: match.score.draws,
        roundsPlayed: match.rounds.length,
        winner: match.winner,
      });

      window.setTimeout(() => {
        if (match.winner === "player") sfx.matchWin();
        else sfx.matchLoss();
        showMatchModal(player, match);
      }, 520);
    } else {
      setControlsDisabled(false);
    }

    isAnimating = false;
  }

  function bindEvents() {
    document.getElementById("player-name-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const input = document.getElementById("player-name-input");
      const nextName = input.value.trim() || "Player";
      player = savePlayer({ ...player, name: nextName });
      renderScoreboard(player, match);
      renderControls(player);
      sfx.select();
    });

    document.querySelectorAll("[data-difficulty]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (isAnimating) return;
        const nextDiff = btn.dataset.difficulty;
        if (nextDiff === player.difficulty) return;
        player = savePlayer({ ...player, difficulty: nextDiff });
        renderControls(player);
        sfx.select();
        startFreshMatch();
      });
    });

    document.querySelectorAll("[data-best-of]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (isAnimating) return;
        const nextBestOf = Number(btn.dataset.bestOf);
        if (nextBestOf === player.bestOf) return;
        player = savePlayer({ ...player, bestOf: nextBestOf });
        renderControls(player);
        sfx.select();
        startFreshMatch();
      });
    });

    document.querySelectorAll(".move-btn[data-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playRound(btn.dataset.move);
      });
    });

    document.getElementById("confirm-throw-btn").addEventListener("click", () => {
      if (selectedMove) playRound(selectedMove);
    });

    document.getElementById("new-match-btn").addEventListener("click", () => {
      if (isAnimating) return;
      sfx.select();
      startFreshMatch();
    });

    document.getElementById("play-again-btn").addEventListener("click", () => {
      sfx.select();
      startFreshMatch();
    });

    document.getElementById("close-modal-btn").addEventListener("click", () => {
      hideMatchModal();
    });

    document.getElementById("download-card-btn").addEventListener("click", () => {
      if (lastCompletedMatch) {
        downloadMatchCard(player, lastCompletedMatch);
      }
    });

    document.getElementById("match-modal").addEventListener("click", (event) => {
      if (event.target.id === "match-modal") {
        hideMatchModal();
      }
    });

    document.getElementById("sound-toggle").addEventListener("click", () => {
      player = savePlayer({ ...player, sound: !player.sound });
      setSoundEnabled(player.sound);
      applySoundToggle(player.sound);
      if (player.sound) sfx.select();
    });

    document.getElementById("theme-toggle").addEventListener("click", () => {
      const nextTheme = player.theme === "dark" ? "light" : "dark";
      player = savePlayer({ ...player, theme: nextTheme });
      applyTheme(player.theme);
      sfx.select();
    });

    document.addEventListener("keydown", (event) => {
      const tag = event.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const modalOpen = !document.getElementById("match-modal").hidden;
      if (modalOpen) {
        if (event.key === "Enter") {
          event.preventDefault();
          startFreshMatch();
        } else if (event.key === "Escape") {
          hideMatchModal();
        }
        return;
      }

      if (isAnimating || match.finished) return;

      const lower = event.key.toLowerCase();
      if (KEY_TO_MOVE[lower]) {
        event.preventDefault();
        selectedMove = KEY_TO_MOVE[lower];
        renderSelectedMove(selectedMove);
        sfx.select();
      } else if (event.key === "Enter" && selectedMove) {
        event.preventDefault();
        playRound(selectedMove);
      } else if (event.key === "Escape" && selectedMove) {
        selectedMove = null;
        renderSelectedMove(null);
      }
    });
  }

  function init() {
    mountChoiceIcons();
    setSoundEnabled(player.sound);
    applyTheme(player.theme);
    applySoundToggle(player.sound);
    renderControls(player);
    renderScoreboard(player, match);
    renderIdleStage(match);
    renderRoundLog(match.rounds);
    renderQuickStats(stats);
    bindEvents();
  }

  init();
})(window);
