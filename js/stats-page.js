/**
 * Controller for the dedicated Statistics page (pages/stats.html).
 */
(function (root) {
  "use strict";

  const { MOVES, getMoveLabel } = root.RPS.engine;
  const { loadPlayer, savePlayer, loadStats, resetStats, computeSummary } = root.RPS.storage;
  const { applyTheme } = root.RPS.ui;

  let player = loadPlayer();
  let stats = loadStats();
  let resetArmed = false;
  let resetTimer = null;

  function renderStatsPage() {
    const summary = computeSummary(stats);

    document.getElementById("stat-games").textContent = String(stats.games);
    document.getElementById("stat-matches").textContent =
      `${stats.matches || 0} matches (${stats.matchWins || 0}W / ${stats.matchLosses || 0}L)`;

    document.getElementById("stat-wld").textContent =
      `${stats.wins} / ${stats.losses} / ${stats.draws}`;
    document.getElementById("stat-win-pct").textContent =
      `${summary.winRate}% overall · ${summary.decisiveWinRate}% decisive`;

    if (summary.favouriteMove) {
      const favCount = stats.moves[summary.favouriteMove];
      const favPct = Math.round((favCount / summary.totalMoves) * 100);
      document.getElementById("stat-fav-move").textContent = getMoveLabel(summary.favouriteMove);
      document.getElementById("stat-fav-note").textContent = `${favCount} throws (${favPct}%)`;
    } else {
      document.getElementById("stat-fav-move").textContent = "—";
      document.getElementById("stat-fav-note").textContent = "Throw a round to track";
    }

    document.getElementById("stat-streak").textContent = String(stats.streak);
    document.getElementById("stat-best").textContent = `Longest streak: ${stats.best}`;

    document.getElementById("stat-total-throws").textContent =
      `${summary.totalMoves} ${summary.totalMoves === 1 ? "throw" : "throws"}`;

    const barsEl = document.getElementById("move-bars");
    barsEl.innerHTML = "";
    for (const move of MOVES) {
      const count = stats.moves[move] || 0;
      const pct = summary.totalMoves > 0 ? Math.round((count / summary.totalMoves) * 100) : 0;

      const row = document.createElement("div");
      row.className = "bar-row";

      const meta = document.createElement("div");
      meta.className = "bar-meta";
      meta.innerHTML = `<span>${getMoveLabel(move)}</span><span>${count} (${pct}%)</span>`;

      const track = document.createElement("div");
      track.className = "bar-track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", `${getMoveLabel(move)} usage`);
      track.setAttribute("aria-valuenow", String(pct));
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");

      const fill = document.createElement("div");
      fill.className = `bar-fill ${move}`;
      fill.style.width = `${pct}%`;

      track.appendChild(fill);
      row.append(meta, track);
      barsEl.appendChild(row);
    }

    document.getElementById("hard-acc").textContent =
      summary.hardPredictionAccuracy !== null ? `${summary.hardPredictionAccuracy}%` : "—";
    document.getElementById("hard-pred-count").textContent =
      `${stats.hardMode.correct} / ${stats.hardMode.predictions} correct guesses`;

    document.getElementById("hard-ai-win").textContent =
      summary.hardAiWinRate !== null ? `${summary.hardAiWinRate}%` : "—";
    document.getElementById("hard-rounds").textContent = String(stats.hardMode.rounds);
    document.getElementById("hard-wld").textContent =
      `${stats.hardMode.wins} / ${stats.hardMode.losses} / ${stats.hardMode.draws}`;

    const historyContainer = document.getElementById("match-history-container");
    if (!stats.matchHistory || stats.matchHistory.length === 0) {
      historyContainer.innerHTML =
        `<div class="empty-state">No completed matches yet. Finish a Best-of-3, 5, or 7 match in the Arena to see it logged here.</div>`;
      return;
    }

    const wrap = document.createElement("div");
    wrap.className = "table-wrap";

    const table = document.createElement("table");
    table.className = "data-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">Opponent</th>
          <th scope="col">Format</th>
          <th scope="col">Score</th>
          <th scope="col">Result</th>
        </tr>
      </thead>
      <tbody></tbody>
    `;

    const tbody = table.querySelector("tbody");
    for (const m of stats.matchHistory) {
      const tr = document.createElement("tr");

      const dateStr = new Date(m.date).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      });

      const resultClass = m.winner === "player" ? "win" : "loss";
      const resultLabel = m.winner === "player" ? "Won" : "Lost";

      const tdDate = document.createElement("td");
      tdDate.textContent = dateStr;

      const tdOpp = document.createElement("td");
      tdOpp.textContent = `${m.difficulty[0].toUpperCase()}${m.difficulty.slice(1)} AI`;

      const tdFmt = document.createElement("td");
      tdFmt.textContent = `Best of ${m.bestOf}`;

      const tdScore = document.createElement("td");
      tdScore.textContent = `${m.playerScore} – ${m.aiScore}${m.draws ? ` (${m.draws}D)` : ""}`;

      const tdRes = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = `outcome-pill ${resultClass}`;
      badge.textContent = resultLabel;
      tdRes.appendChild(badge);

      tr.append(tdDate, tdOpp, tdFmt, tdScore, tdRes);
      tbody.appendChild(tr);
    }

    wrap.appendChild(table);
    historyContainer.innerHTML = "";
    historyContainer.appendChild(wrap);
  }

  function bindEvents() {
    document.getElementById("theme-toggle").addEventListener("click", () => {
      const nextTheme = player.theme === "dark" ? "light" : "dark";
      player = savePlayer({ ...player, theme: nextTheme });
      applyTheme(player.theme);
    });

    const resetBtn = document.getElementById("reset-stats-btn");
    const statusEl = document.getElementById("reset-status");

    resetBtn.addEventListener("click", () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = "Confirm Reset?";
        statusEl.textContent = "Click again within 5 seconds to permanently clear local stats.";
        resetTimer = window.setTimeout(() => {
          resetArmed = false;
          resetBtn.textContent = "Reset All Stats";
          statusEl.textContent = "";
        }, 5000);
        return;
      }

      window.clearTimeout(resetTimer);
      resetArmed = false;
      stats = resetStats();
      resetBtn.textContent = "Reset All Stats";
      statusEl.textContent = "All statistics and move history have been cleared.";
      renderStatsPage();
    });
  }

  applyTheme(player.theme);
  renderStatsPage();
  bindEvents();
})(window);
