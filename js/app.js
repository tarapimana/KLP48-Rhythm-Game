"use strict";
// SUPERSTAR KLP48 — app shell: screen navigation, song library, options, header.
window.KLP48 = window.KLP48 || {};

(function () {
  const $ = function (id) { return document.getElementById(id); };
  const SCREENS = ["title", "menu", "library", "credits", "game"];
  const BACK_TARGET = { library: "menu", credits: "menu", game: "library" };
  let currentScreen = "title";
  let selectedSongId = null;
  let selectedDifficulty = "normal";

  /* ---------- navigation ---------- */

  function showScreen(name) {
    if (!SCREENS.includes(name)) return;
    if (currentScreen === "game" && name !== "game" && KLP48.Game.isRunning()) KLP48.Game.stop();
    currentScreen = name;
    SCREENS.forEach(function (s) {
      const el = $("screen-" + s);
      if (el) el.classList.toggle("active", s === name);
    });
    $("backBtn").hidden = !BACK_TARGET[name];
    $("optionBtn").hidden = name === "game";
    if (name === "library") renderLibrary();
    if (name === "menu" || name === "library") refreshHeader();
    window.scrollTo(0, 0);
  }

  function refreshHeader() {
    const points = KLP48.Save.points();
    $("pointsValue").textContent = points.toLocaleString();
    const menuPoints = $("pointsValueMenu");
    if (menuPoints) menuPoints.textContent = points.toLocaleString();
    const bestEl = $("menuBestScore");
    if (bestEl) {
      let best = 0;
      const scores = KLP48.Save.data.bestScores;
      for (const songId in scores) for (const d in scores[songId]) best = Math.max(best, scores[songId][d].score || 0);
      bestEl.textContent = best.toLocaleString();
    }
    const playsEl = $("menuPlays");
    if (playsEl) playsEl.textContent = KLP48.Save.data.stats.totalPlays;
  }
  KLP48.refreshHeader = refreshHeader;

  /* ---------- song library ---------- */

  function bestSummary(song) {
    let best = null;
    let cleared = false;
    let plays = 0;
    song.difficulties.forEach(function (d) {
      const e = KLP48.Save.entry(song.id, d);
      if (!e) return;
      plays += e.plays || 0;
      if (e.cleared) cleared = true;
      if (!best || e.score > best.score) best = e;
    });
    return { best: best, cleared: cleared, plays: plays };
  }

  function renderLibrary() {
    const query = $("songSearch").value.trim().toLowerCase();
    const sort = $("songSort").value;
    let songs = KLP48.SONGS.filter(function (s) {
      return !query || s.title.toLowerCase().includes(query) || s.artist.toLowerCase().includes(query);
    });
    songs = songs.slice().sort(function (a, b) {
      return sort === "za" ? b.title.localeCompare(a.title) : a.title.localeCompare(b.title);
    });

    const list = $("songList");
    if (!songs.length) {
      list.innerHTML = '<div class="empty-state">No songs match "' + escapeHtml(query) + '".</div>';
      return;
    }
    list.innerHTML = songs.map(function (s) {
      const sum = bestSummary(s);
      const badges = s.difficulties.map(function (d) {
        return '<span class="diff-badge" data-diff="' + d + '">' + KLP48.DIFFICULTY_META[d].label + "</span>";
      }).join("");
      return (
        '<button class="song-row" data-song="' + s.id + '">' +
          '<img class="song-cover" src="' + s.cover + '" alt="' + escapeHtml(s.title) + ' cover" loading="lazy">' +
          '<span class="song-info">' +
            '<span class="song-name">' + escapeHtml(s.title) + "</span>" +
            '<span class="song-artist">' + escapeHtml(s.artist) + " · " + KLP48.formatDuration(s.duration) + "</span>" +
            '<span class="song-badges">' + badges + "</span>" +
          "</span>" +
          '<span class="song-score">' +
            '<small>BEST</small><b>' + (sum.best ? sum.best.score.toLocaleString() : "—") + "</b>" +
            '<small>' + (sum.cleared ? "CLEARED" : sum.plays ? sum.plays + " PLAY" + (sum.plays > 1 ? "S" : "") : "NOT PLAYED") + "</small>" +
          "</span>" +
        "</button>"
      );
    }).join("");

    list.querySelectorAll(".song-row").forEach(function (row) {
      row.addEventListener("click", function () { openSongModal(row.dataset.song); });
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- song + difficulty modal ---------- */

  function openSongModal(songId) {
    const song = KLP48.getSong(songId);
    if (!song) return;
    selectedSongId = songId;
    selectedDifficulty = song.difficulties.includes(selectedDifficulty) ? selectedDifficulty : song.difficulties[0];

    $("songModalCover").src = song.cover;
    $("songModalCover").alt = song.title + " cover";
    $("songModalTitle").textContent = song.title;
    $("songModalSubtitle").textContent = song.subtitle;
    $("songModalMeta").textContent = song.artist + " · " + song.bpm + " BPM · " + KLP48.formatDuration(song.duration);

    $("songModalDiffs").innerHTML = song.difficulties.map(function (d) {
      const chart = KLP48.getChart(song.id, d);
      const e = KLP48.Save.entry(song.id, d);
      return (
        '<button class="diff-card" data-diff="' + d + '" style="--diff-color:' + KLP48.DIFFICULTY_META[d].color + '">' +
          "<b>" + KLP48.DIFFICULTY_META[d].label + "</b>" +
          "<span>LV. " + (chart ? chart.level : "?") + "</span>" +
          "<small>BEST " + (e ? e.score.toLocaleString() : "—") + (e && e.cleared ? " · CLEAR" : "") + "</small>" +
        "</button>"
      );
    }).join("");

    function selectDiff(diff) {
      selectedDifficulty = diff;
      $("songModalDiffs").querySelectorAll(".diff-card").forEach(function (c) {
        c.classList.toggle("selected", c.dataset.diff === diff);
      });
    }
    $("songModalDiffs").querySelectorAll(".diff-card").forEach(function (c) {
      c.addEventListener("click", function () { selectDiff(c.dataset.diff); });
    });
    selectDiff(selectedDifficulty);

    $("playSongBtn").onclick = function () {
      $("songModal").classList.remove("show");
      showScreen("game");
      KLP48.Game.start(song, selectedDifficulty);
    };
    $("songModal").classList.add("show");
  }

  /* ---------- options ---------- */

  function openOptions() {
    const s = KLP48.Save.data.settings;
    $("noteSpeed").value = s.noteSpeed;
    $("noteSpeedValue").textContent = s.noteSpeed;
    $("vibrationToggle").checked = !!s.vibration;
    $("audioOffset").value = s.audioOffset || 0;
    $("audioOffsetValue").textContent = (s.audioOffset || 0) > 0 ? "+" + (s.audioOffset || 0) : (s.audioOffset || 0);
    $("optionModal").classList.add("show");
  }

  function bindOptions() {
    $("noteSpeed").addEventListener("input", function () {
      KLP48.Save.data.settings.noteSpeed = Number(this.value);
      $("noteSpeedValue").textContent = this.value;
      KLP48.Save.save();
    });
    $("vibrationToggle").addEventListener("change", function () {
      KLP48.Save.data.settings.vibration = this.checked;
      KLP48.Save.save();
    });
    $("audioOffset").addEventListener("input", function () {
      const v = Number(this.value);
      KLP48.Save.data.settings.audioOffset = v;
      $("audioOffsetValue").textContent = v > 0 ? "+" + v : v;
      KLP48.Save.save();
    });
    $("fullscreenBtn").addEventListener("click", toggleFullscreen);
    $("titleFullscreenBtn").addEventListener("click", toggleFullscreen);
    $("optionFullscreenBtn").addEventListener("click", toggleFullscreen);
  }

  function toggleFullscreen() {
    const el = document.documentElement;
    if (document.fullscreenElement) {
      document.exitFullscreen && document.exitFullscreen();
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(function () {});
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock("landscape").catch(function () {});
      }
    }
  }

  /* ---------- wiring ---------- */

  document.addEventListener("DOMContentLoaded", function () {
    KLP48.Save.load();
    KLP48.Game.init();
    bindOptions();

    $("startBtn").addEventListener("click", function () { showScreen("menu"); });
    $("backBtn").addEventListener("click", function () {
      const target = BACK_TARGET[currentScreen];
      if (target) showScreen(target);
    });
    $("optionBtn").addEventListener("click", openOptions);

    $("tileLibrary").addEventListener("click", function () { showScreen("library"); });
    $("tileCredits").addEventListener("click", function () { showScreen("credits"); });
    $("tileDaily").addEventListener("click", function () { openSoonModal("DAILY rewards", "Daily login rewards arrive in Phase 3 of development."); });
    $("tileCards").addEventListener("click", function () { openSoonModal("MY CARDS", "The card collection arrives in Phase 3 of development."); });

    $("songSearch").addEventListener("input", renderLibrary);
    $("songSort").addEventListener("change", renderLibrary);

    $("endGameBtn").addEventListener("click", function () {
      KLP48.Game.stop();
      showScreen("library");
    });
    $("retryButton").addEventListener("click", function () {
      $("resultModal").classList.remove("show");
      const song = KLP48.getSong(selectedSongId);
      if (song) KLP48.Game.start(song, selectedDifficulty);
    });
    $("closeResults").addEventListener("click", function () {
      $("resultModal").classList.remove("show");
      showScreen("library");
    });

    document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (e) {
        if (e.target === backdrop && backdrop.id !== "resultModal") backdrop.classList.remove("show");
      });
    });
    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const modal = btn.closest(".modal-backdrop");
        if (modal) modal.classList.remove("show");
      });
    });

    refreshHeader();
    showScreen("title");
  });

  function openSoonModal(title, message) {
    $("soonTitle").textContent = title;
    $("soonMessage").textContent = message;
    $("soonModal").classList.add("show");
  }
})();
