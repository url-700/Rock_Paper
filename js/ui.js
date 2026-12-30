/**
 * DOM rendering & animation helpers for the main Arena page.
 * Also renders a shareable PNG match summary card using HTML5 Canvas.
 */
(function (root) {
  "use strict";

  const { getMoveLabel, explainOutcome, winsNeeded } = root.RPS.engine;
  const { computeSummary } = root.RPS.storage;
  const { getHandSvg } = root.RPS.icons;

  const DIFFICULTY_NAMES = {
    easy: "Easy AI",
    medium: "Medium AI",
    hard: "Hard AI",
  };

  function mountChoiceIcons() {
    document.querySelectorAll(".move-icon-slot[data-icon]").forEach((slot) => {
      slot.innerHTML = getHandSvg(slot.dataset.icon);
    });
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    const btn = document.getElementById("theme-toggle");
    const icon = document.getElementById("theme-icon");
    if (btn) btn.setAttribute("aria-pressed", String(isDark));
    if (icon) icon.textContent = isDark ? "☀️" : "🌙";
  }

  function applySoundToggle(enabled) {
    const btn = document.getElementById("sound-toggle");
    const icon = document.getElementById("sound-icon");
    if (btn) btn.setAttribute("aria-pressed", String(Boolean(enabled)));
    if (icon) icon.textContent = enabled ? "🔊" : "🔇";
  }

  function renderControls(player) {
    const nameInput = document.getElementById("player-name-input");
    if (nameInput && document.activeElement !== nameInput) {
      nameInput.value = player.name === "Player" ? "" : player.name;
    }

    document.querySelectorAll("[data-difficulty]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.difficulty === player.difficulty));
    });

    document.querySelectorAll("[data-best-of]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(Number(btn.dataset.bestOf) === Number(player.bestOf)));
    });
  }

  function renderScoreboard(player, match) {
    const target = winsNeeded(match.bestOf);
    document.getElementById("player-name-display").textContent = player.name;
    document.getElementById("ai-name-display").textContent = DIFFICULTY_NAMES[match.difficulty];
    document.getElementById("player-score").textContent = String(match.score.player);
    document.getElementById("ai-score").textContent = String(match.score.ai);
    document.getElementById("round-pill").textContent = `Round ${match.round}`;
    document.getElementById("format-meta").textContent = `Best of ${match.bestOf} · First to ${target}`;

    const renderPips = (containerId, filled, cls) => {
      const el = document.getElementById(containerId);
      el.innerHTML = "";
      for (let i = 0; i < target; i += 1) {
        const pip = document.createElement("span");
        pip.className = i < filled ? `pip ${cls}` : "pip";
        el.appendChild(pip);
      }
    };

    renderPips("player-pips", match.score.player, "filled-player");
    renderPips("ai-pips", match.score.ai, "filled-ai");
  }

  function renderIdleStage(match) {
    const playerFrame = document.getElementById("player-hand-frame");
    const aiFrame = document.getElementById("ai-hand-frame");
    const duelStage = document.getElementById("duel-stage");
    const overlay = document.getElementById("countdown-overlay");

    duelStage.classList.remove("is-counting");
    overlay.classList.remove("visible");

    playerFrame.className = "hand-frame";
    aiFrame.className = "hand-frame";
    playerFrame.innerHTML = getHandSvg("ready");
    aiFrame.innerHTML = getHandSvg("ready");

    document.getElementById("player-move-label").textContent = "Ready";
    document.getElementById("ai-move-label").textContent = "Ready";

    const panel = document.getElementById("result-panel");
    panel.className = "result-panel";
    document.getElementById("result-headline").textContent = "Make your opening move";
    document.getElementById("result-detail").textContent =
      `Pick Rock, Paper, or Scissors below to start a Best-of-${match.bestOf} match.`;

    const aiNote =
      match.difficulty === "easy"
        ? "Easy mode throws uniformly at random every round."
        : match.difficulty === "medium"
          ? "Medium mode mixes 70% random moves with 30% frequency countering."
          : "Hard mode analyzes your last-3 and last-2 move sequences and explains every decision.";
    document.getElementById("ai-reasoning-text").textContent = aiNote;
  }

  function renderSelectedMove(selectedMove) {
    document.querySelectorAll(".move-btn[data-move]").forEach((btn) => {
      const isSel = btn.dataset.move === selectedMove;
      btn.classList.toggle("is-selected", isSel);
    });

    const confirmBar = document.getElementById("confirm-bar");
    const text = document.getElementById("selected-move-text");
    if (selectedMove) {
      text.textContent = getMoveLabel(selectedMove);
      confirmBar.hidden = false;
    } else {
      confirmBar.hidden = true;
    }
  }

  function setControlsDisabled(disabled) {
    document.querySelectorAll(".move-btn[data-move]").forEach((btn) => {
      btn.disabled = disabled;
    });
    const confirmBtn = document.getElementById("confirm-throw-btn");
    if (confirmBtn) confirmBtn.disabled = disabled;
  }

  function wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async function playCountdownAnimation(onTick) {
    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const duelStage = document.getElementById("duel-stage");
    const overlay = document.getElementById("countdown-overlay");
    const word = document.getElementById("countdown-word");
    const playerFrame = document.getElementById("player-hand-frame");
    const aiFrame = document.getElementById("ai-hand-frame");

    playerFrame.className = "hand-frame";
    aiFrame.className = "hand-frame";
    playerFrame.innerHTML = getHandSvg("rock");
    aiFrame.innerHTML = getHandSvg("rock");
    document.getElementById("player-move-label").textContent = "…";
    document.getElementById("ai-move-label").textContent = "…";

    if (prefersReduced) {
      onTick?.(3);
      await wait(120);
      return;
    }

    const steps = ["Rock…", "Paper…", "Scissors!"];
    duelStage.classList.add("is-counting");
    overlay.classList.add("visible");

    for (let i = 0; i < steps.length; i += 1) {
      word.textContent = steps[i];
      word.style.animation = "none";
      void word.offsetWidth;
      word.style.animation = "";
      onTick?.(i + 1);
      await wait(270);
    }

    overlay.classList.remove("visible");
    duelStage.classList.remove("is-counting");
  }

  function renderRoundReveal({ playerMove, aiDecision, result }) {
    const playerFrame = document.getElementById("player-hand-frame");
    const aiFrame = document.getElementById("ai-hand-frame");

    playerFrame.innerHTML = getHandSvg(playerMove);
    aiFrame.innerHTML = getHandSvg(aiDecision.move);

    playerFrame.className = `hand-frame move-${playerMove}`;
    aiFrame.className = `hand-frame move-${aiDecision.move}`;

    if (result === "win") {
      playerFrame.classList.add("is-winner");
      aiFrame.classList.add("is-loser");
    } else if (result === "loss") {
      aiFrame.classList.add("is-winner");
      playerFrame.classList.add("is-loser");
    }

    document.getElementById("player-move-label").textContent = getMoveLabel(playerMove);
    document.getElementById("ai-move-label").textContent = getMoveLabel(aiDecision.move);

    const panel = document.getElementById("result-panel");
    panel.className = `result-panel outcome-${result}`;

    const headlines = {
      win: "You win this round!",
      loss: "AI wins this round",
      draw: "It's a draw!",
    };

    document.getElementById("result-headline").textContent = headlines[result];
    document.getElementById("result-detail").textContent = explainOutcome(
      playerMove,
      aiDecision.move,
      result
    );
    document.getElementById("ai-reasoning-text").textContent = aiDecision.reason;
  }

  function renderRoundLog(rounds) {
    const log = document.getElementById("round-log");
    const pill = document.getElementById("log-count-pill");
    pill.textContent = `${rounds.length} ${rounds.length === 1 ? "round" : "rounds"}`;

    if (rounds.length === 0) {
      log.innerHTML = `<li class="empty-state">Your rounds and the AI's exact reasoning will appear here as you play.</li>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    const ordered = [...rounds].reverse();

    for (const entry of ordered) {
      const li = document.createElement("li");
      li.className = "log-item";

      const top = document.createElement("div");
      top.className = "log-top";

      const matchup = document.createElement("div");
      matchup.className = "log-matchup";

      const num = document.createElement("span");
      num.className = "log-round-num";
      num.textContent = `#${entry.round}`;

      const vs = document.createElement("span");
      vs.textContent = `${getMoveLabel(entry.playerMove)} vs ${getMoveLabel(entry.aiMove)}`;

      matchup.append(num, vs);

      const badge = document.createElement("span");
      badge.className = `outcome-pill ${entry.result}`;
      badge.textContent = entry.result;

      top.append(matchup, badge);

      const reason = document.createElement("p");
      reason.className = "log-reason";
      reason.textContent = entry.reason;

      li.append(top, reason);
      fragment.appendChild(li);
    }

    log.innerHTML = "";
    log.appendChild(fragment);
  }

  function renderQuickStats(stats) {
    const summary = computeSummary(stats);

    document.getElementById("quick-win-rate").textContent = `${summary.winRate}%`;
    document.getElementById("quick-games").textContent =
      `${stats.games} ${stats.games === 1 ? "round" : "rounds"} played`;

    document.getElementById("quick-streak").textContent = String(stats.streak);
    document.getElementById("quick-best-streak").textContent = `Best: ${stats.best}`;

    document.getElementById("quick-fav-move").textContent = summary.favouriteMove
      ? getMoveLabel(summary.favouriteMove)
      : "—";

    if (summary.hardPredictionAccuracy !== null) {
      document.getElementById("quick-ai-acc").textContent = `${summary.hardPredictionAccuracy}%`;
      document.getElementById("quick-ai-note").textContent =
        `${stats.hardMode.correct}/${stats.hardMode.predictions} reads`;
    } else {
      document.getElementById("quick-ai-acc").textContent = "—";
      document.getElementById("quick-ai-note").textContent = "Play Hard mode";
    }
  }

  function showMatchModal(player, match) {
    const modal = document.getElementById("match-modal");
    const won = match.winner === "player";

    document.getElementById("modal-eyebrow").textContent = won ? "Victory" : "Defeat";
    document.getElementById("modal-title").textContent = won
      ? `${player.name} won the match!`
      : `${DIFFICULTY_NAMES[match.difficulty]} took the match`;
    document.getElementById("modal-subtitle").textContent =
      `Best of ${match.bestOf} · ${match.rounds.length} rounds played`;

    document.getElementById("modal-player-name").textContent = player.name;
    document.getElementById("modal-player-score").textContent = String(match.score.player);
    document.getElementById("modal-ai-name").textContent = DIFFICULTY_NAMES[match.difficulty];
    document.getElementById("modal-ai-score").textContent = String(match.score.ai);

    const strip = document.getElementById("modal-summary-strip");
    strip.innerHTML = "";
    for (const r of match.rounds) {
      const chip = document.createElement("span");
      chip.className = `summary-chip ${r.result}`;
      chip.textContent = `R${r.round}: ${getMoveLabel(r.playerMove)[0]} vs ${getMoveLabel(r.aiMove)[0]}`;
      strip.appendChild(chip);
    }

    document.getElementById("modal-draw-note").textContent =
      match.score.draws > 0
        ? `Includes ${match.score.draws} draw ${match.score.draws === 1 ? "round" : "rounds"}.`
        : "No draws — every round was decisive.";

    modal.hidden = false;
    document.getElementById("play-again-btn").focus();
  }

  function hideMatchModal() {
    const modal = document.getElementById("match-modal");
    modal.hidden = true;
  }

  function downloadMatchCard(player, match) {
    const canvas = document.getElementById("share-canvas");
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const won = match.winner === "player";

    ctx.fillStyle = "#f6f2ea";
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#18181b";
    ctx.fillRect(52, 52, w - 96, h - 96);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(42, 42, w - 96, h - 96);
    ctx.strokeStyle = "#18181b";
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, w - 96, h - 96);

    ctx.fillStyle = won ? "#166534" : "#b42318";
    ctx.fillRect(42, 42, w - 96, 86);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 32px system-ui, sans-serif";
    ctx.fillText(won ? "MATCH VICTORY" : "MATCH COMPLETE", 78, 97);
    ctx.font = "700 20px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`BEST OF ${match.bestOf}`, w - 82, 95);
    ctx.textAlign = "left";

    ctx.fillStyle = "#52525b";
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.fillText(player.name.toUpperCase(), 82, 200);
    ctx.textAlign = "right";
    ctx.fillText(DIFFICULTY_NAMES[match.difficulty].toUpperCase(), w - 82, 200);

    ctx.textAlign = "left";
    ctx.fillStyle = "#18181b";
    ctx.font = "900 108px monospace";
    ctx.fillText(String(match.score.player), 82, 306);

    ctx.textAlign = "center";
    ctx.fillStyle = "#52525b";
    ctx.font = "800 36px monospace";
    ctx.fillText("VS", w / 2, 282);

    ctx.textAlign = "right";
    ctx.fillStyle = "#18181b";
    ctx.font = "900 108px monospace";
    ctx.fillText(String(match.score.ai), w - 82, 306);

    ctx.textAlign = "left";
    ctx.strokeStyle = "#d6cfc0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(82, 354);
    ctx.lineTo(w - 82, 354);
    ctx.stroke();

    ctx.fillStyle = "#18181b";
    ctx.font = "700 20px system-ui, sans-serif";
    ctx.fillText(
      `Rounds: ${match.rounds.length}   |   Draws: ${match.score.draws}   |   Date: ${new Date().toLocaleDateString()}`,
      82,
      400
    );
    ctx.fillStyle = "#52525b";
    ctx.font = "600 17px monospace";
    ctx.fillText("Rock Paper Scissors · Predictive AI Arena", 82, 438);

    const link = document.createElement("a");
    link.download = `rps-match-${won ? "win" : "result"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  root.RPS = root.RPS || {};
  root.RPS.ui = {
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
  };
})(typeof window !== "undefined" ? window : globalThis);
