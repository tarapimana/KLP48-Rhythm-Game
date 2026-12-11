"use strict";
// SUPERSTAR KLP48 — app shell: screen navigation, song library, options, header.
window.KLP48 = window.KLP48 || {};

(function () {
  const $ = function (id) { return document.getElementById(id); };
  const SCREENS = ["title", "menu", "library", "credits", "cards", "daily", "game"];
  const BACK_TARGET = { library: "menu", credits: "menu", cards: "menu", daily: "menu", game: "library" };
  let currentScreen = "title";
  let selectedSongId = null;
  let selectedDifficulty = "normal";
  let cardFilter = "all";
  let cardGenFilter = "all";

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
    if (name === "cards") renderCards();
    if (name === "daily") updateDaily();
    if (name === "menu" || name === "library" || name === "cards") refreshHeader();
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
    const cardsEl = $("menuCards");
    if (cardsEl) {
      const owned = KLP48.Cards.POOL.filter(function (c) { return KLP48.Cards.owned(c.id) > 0; }).length;
      cardsEl.textContent = owned + "/" + KLP48.Cards.POOL.length;
    }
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

  /* ---------- my cards ---------- */

  function cardVisual(card, count, locked) {
    const rarity = KLP48.Cards.RARITIES[card.rarity];
    const stars = "★".repeat(rarity.stars);
    return (
      '<span class="card-art" style="background-image:url(' + card.art + ')"></span>' +
      '<span class="card-glow" style="background:linear-gradient(160deg,' + card.colors[0] + '33,' + card.colors[1] + '55)"></span>' +
      '<span class="card-rarity" style="color:' + rarity.color + '">' + card.rarity + "</span>" +
      '<span class="card-stars" style="color:' + rarity.color + '">' + stars + "</span>" +
      '<span class="card-mono" style="background:linear-gradient(140deg,' + card.colors[0] + ',' + card.colors[1] + ')">' +
        (locked ? "?" : card.name.slice(0, 1)) +
      "</span>" +
      '<span class="card-name">' + (locked ? "???" : escapeHtml(card.name)) + "</span>" +
      (locked
        ? '<span class="card-lock">&#128274;</span>'
        : count > 1 ? '<span class="card-count">x' + count + "</span>" : "")
    );
  }

  function renderCards() {
    const pool = KLP48.Cards.POOL;
    const ownedIds = pool.filter(function (c) { return KLP48.Cards.owned(c.id) > 0; });
    const totalCopies = ownedIds.reduce(function (sum, c) { return sum + KLP48.Cards.owned(c.id); }, 0);
    $("cardsOwned").textContent = ownedIds.length;
    $("cardsTotal").textContent = pool.length;
    $("cardsDupes").textContent = Math.max(0, totalCopies - ownedIds.length);

    const order = { SSR: 0, SR: 1, R: 2 };
    const cards = pool
      .filter(function (c) {
        return (cardFilter === "all" || c.rarity === cardFilter) &&
          (cardGenFilter === "all" || c.gen === cardGenFilter);
      })
      .slice()
      .sort(function (a, b) {
        return order[a.rarity] - order[b.rarity] || a.name.localeCompare(b.name);
      });

    $("cardGrid").innerHTML = cards.map(function (c) {
      const count = KLP48.Cards.owned(c.id);
      return (
        '<button class="card rarity-' + c.rarity + (count ? "" : " locked") + '" data-card="' + c.id + '">' +
          cardVisual(c, count, count === 0) +
        "</button>"
      );
    }).join("");

    $("cardGrid").querySelectorAll(".card").forEach(function (el) {
      el.addEventListener("click", function () { openCardModal(el.dataset.card); });
    });

    $("cardFilters").querySelectorAll(".chip").forEach(function (chip) {
      chip.classList.toggle("selected", chip.dataset.filter === cardFilter);
    });
    $("cardGenFilters").querySelectorAll(".chip").forEach(function (chip) {
      chip.classList.toggle("selected", chip.dataset.gen === cardGenFilter);
    });
  }

  function openCardModal(cardId) {
    const card = KLP48.Cards.get(cardId);
    if (!card) return;
    const count = KLP48.Cards.owned(card.id);
    const rarity = KLP48.Cards.RARITIES[card.rarity];
    $("cardModalVisual").className = "card card-big rarity-" + card.rarity + (count ? "" : " locked");
    $("cardModalVisual").innerHTML = cardVisual(card, count, count === 0);
    $("cardModalRarity").textContent = rarity.label + " · " + "★".repeat(rarity.stars) + " · " + card.gen;
    $("cardModalRarity").style.color = rarity.color;
    $("cardModalName").textContent = count ? card.name : "???";
    $("cardModalFlavor").textContent = count ? '"' + card.flavor + '"' : "Not collected yet. Open daily packs and clear songs to find it.";
    $("cardModalAppeal").textContent = count ? card.appeal : "—";
    $("cardModalCount").textContent = count;
    $("cardModal").classList.add("show");
  }

  /* ---------- daily rewards ---------- */

  function updateDaily() {
    const daily = KLP48.Save.data.daily;
    const claimable = KLP48.Cards.canClaim();
    $("dailyStreak").textContent = daily.streak;
    $("dailyClaims").textContent = daily.totalClaims;
    $("dailyNext").textContent = claimable ? "READY!" : KLP48.Cards.timeUntilNextClaim();
    $("dailyClaimBtn").disabled = !claimable;
    $("dailyClaimBtn").textContent = claimable ? "CLAIM DAILY PACK" : "CLAIMED — COME BACK TOMORROW";
  }

  function openRewardModal(result) {
    $("rewardTitle").textContent = "+" + result.points + " POINTS · " + result.cards.length + " CARDS";
    $("rewardSub").textContent = result.streak > 1 ? result.streak + "-day streak! Bonus points included." : "Daily pack opened.";
    $("rewardCards").innerHTML = result.cards.map(function (r) {
      return (
        '<button class="flip-card" aria-label="Reveal card">' +
          '<span class="flip-inner">' +
            '<span class="flip-face flip-back"><span class="flip-logo">KLP48</span></span>' +
            '<span class="flip-face flip-front">' +
              '<span class="card rarity-' + r.card.rarity + '">' + cardVisual(r.card, 1, false) + "</span>" +
              (r.isNew ? '<span class="new-tag">NEW!</span>' : "") +
            "</span>" +
          "</span>" +
        "</button>"
      );
    }).join("");
    $("rewardCards").querySelectorAll(".flip-card").forEach(function (el) {
      el.addEventListener("click", function () { el.classList.add("flipped"); });
    });
    $("rewardModal").classList.add("show");
  }

  /* ---------- options ---------- */

  function openOptions() {
    const s = KLP48.Save.data.settings;
    $("noteSpeed").value = s.noteSpeed;
    $("noteSpeedValue").textContent = s.noteSpeed;
    $("vibrationToggle").checked = !!s.vibration;
    $("audioOffset").value = s.audioOffset || 0;
    $("audioOffsetValue").textContent = (s.audioOffset || 0) > 0 ? "+" + (s.audioOffset || 0) : (s.audioOffset || 0);
    $("saveStatus").textContent = "";
    $("optionModal").classList.add("show");
  }

  /* ---------- save data: export / import ---------- */

  function setSaveStatus(message, isError) {
    const el = $("saveStatus");
    el.textContent = message;
    el.classList.toggle("error", !!isError);
  }

  function bindSaveData() {
    $("exportBtn").addEventListener("click", function () {
      const blob = new Blob([KLP48.Save.exportJSON()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const date = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = "superstar-klp48-progress-" + date + ".json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      setSaveStatus("Progress exported. Keep the file somewhere safe.", false);
    });

    $("importBtn").addEventListener("click", function () {
      $("importFile").click();
    });

    $("importFile").addEventListener("change", function () {
      const file = this.files && this.files[0];
      this.value = "";
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        const result = KLP48.Save.importJSON(String(reader.result));
        if (!result.ok) {
          setSaveStatus("Import failed: " + result.errors.join(" "), true);
          return;
        }
        const s = result.summary;
        let message = "Progress imported: " + s.points.toLocaleString() + " points, " +
          s.bestEntries + " best score" + (s.bestEntries === 1 ? "" : "s") + ", " +
          s.cards + " card type" + (s.cards === 1 ? "" : "s") + ".";
        if (s.dropped > 0) message += " " + s.dropped + " unknown card entry ignored.";
        setSaveStatus(message, false);
        refreshHeader();
        renderCards();
        updateDaily();
      };
      reader.onerror = function () {
        setSaveStatus("Import failed: the file could not be read.", true);
      };
      reader.readAsText(file);
    });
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
    bindSaveData();

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      const open = document.querySelector(".modal-backdrop.show");
      if (open && open.id !== "resultModal") open.classList.remove("show");
    });

    $("startBtn").addEventListener("click", function () { showScreen("menu"); });
    $("backBtn").addEventListener("click", function () {
      const target = BACK_TARGET[currentScreen];
      if (target) showScreen(target);
    });
    $("optionBtn").addEventListener("click", openOptions);

    $("tileLibrary").addEventListener("click", function () { showScreen("library"); });
    $("tileCredits").addEventListener("click", function () { showScreen("credits"); });
    $("tileDaily").addEventListener("click", function () { showScreen("daily"); });
    $("tileCards").addEventListener("click", function () { showScreen("cards"); });

    $("cardFilters").querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        cardFilter = chip.dataset.filter;
        renderCards();
      });
    });
    $("cardGenFilters").querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        cardGenFilter = chip.dataset.gen;
        renderCards();
      });
    });

    $("dailyClaimBtn").addEventListener("click", function () {
      const result = KLP48.Cards.claimDaily();
      if (!result.ok) return;
      refreshHeader();
      updateDaily();
      openRewardModal(result);
    });
    setInterval(updateDaily, 1000);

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
})();
