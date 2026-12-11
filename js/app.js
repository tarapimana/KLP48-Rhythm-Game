"use strict";
// SUPERSTAR KLP48 — app shell: screen navigation, song library, options, header.
window.KLP48 = window.KLP48 || {};

(function () {
  const $ = function (id) { return document.getElementById(id); };
  const SCREENS = ["title", "menu", "library", "credits", "cards", "daily", "game"];
  const NAV_TABS = ["menu", "library", "cards", "daily", "credits"];
  const BACK_TARGET = { library: "menu", credits: "menu", cards: "menu", daily: "menu", game: "library" };
  let currentScreen = "title";
  let selectedSongId = null;
  let selectedDifficulty = "normal";
  let cardFilter = "all";
  let cardGenFilter = "all";
  let heroIndex = 0;
  let heroTimer = 0;
  let weekSig = "";
  let shelfActive = 0;
  let shelfSongs = [];

  /* ---------- navigation ---------- */

  function showScreen(name) {
    if (!SCREENS.includes(name)) return;
    if (currentScreen === "game" && name !== "game" && KLP48.Game.isRunning()) KLP48.Game.stop();
    currentScreen = name;
    document.body.dataset.screen = name;
    SCREENS.forEach(function (s) {
      const el = $("screen-" + s);
      if (el) el.classList.toggle("active", s === name);
    });
    NAV_TABS.forEach(function (s) {
      const tab = document.querySelector('.tab[data-nav="' + s + '"]');
      if (tab) tab.classList.toggle("selected", s === name);
    });
    $("backBtn").hidden = !BACK_TARGET[name];
    $("optionBtn").hidden = name === "game";
    if (name === "library") renderLibrary();
    if (name === "cards") renderCards();
    if (name === "daily") updateDaily();
    if (name === "menu") startHero();
    else stopHero();
    if (name !== "game") refreshHeader();
    window.scrollTo(0, 0);
  }

  /* ---------- fan level (cosmic XP from plays, points and cards) ---------- */

  function fanLevel() {
    const s = KLP48.Save.data;
    const owned = KLP48.Cards.POOL.filter(function (c) { return KLP48.Cards.owned(c.id) > 0; }).length;
    const xp = s.stats.totalPlays * 30 + Math.floor(s.points / 10) + owned * 40;
    const NEED = 300;
    return { level: 1 + Math.floor(xp / NEED), pct: Math.round((xp % NEED) / NEED * 100) };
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
    const lv = fanLevel();
    const lvEl = $("playerLevel");
    if (lvEl) lvEl.textContent = "LV " + lv.level;
    const lvBar = $("levelBar");
    if (lvBar) lvBar.style.width = lv.pct + "%";
    const claimable = KLP48.Cards.canClaim();
    const dot = $("dailyDot");
    if (dot) dot.classList.toggle("on", claimable);
    const badge = $("dailyBadge");
    if (badge) badge.classList.toggle("on", claimable);
    if (cardsEl) {
      const owned = KLP48.Cards.POOL.filter(function (c) { return KLP48.Cards.owned(c.id) > 0; }).length;
      cardsEl.textContent = owned + "/" + KLP48.Cards.POOL.length;
    }
    const avatar = $("playerAvatar");
    if (avatar) {
      const featured = heroSlots();
      avatar.textContent = featured.length ? featured[heroIndex % featured.length].name.slice(0, 1) : "K";
    }
  }
  KLP48.refreshHeader = refreshHeader;

  /* ---------- home hero (rotating featured member from the photo set) ---------- */

  // Featured slots are a fixed deterministic sample of the card pool: every 3rd
  // member's SSR card (pool order is member-major, so SSR sits at index %3 === 2).
  // The banner therefore changes only when the roster changes — no randomness.
  function heroSlots() {
    return KLP48.Cards.POOL.filter(function (c, i) { return c.rarity === "SSR" && i % 9 === 2; });
  }

  function paintHero() {
    const featured = heroSlots();
    if (!featured.length) return;
    const card = featured[heroIndex % featured.length];
    const art = $("heroArt");
    art.innerHTML = '<img src="' + card.art + '" alt="' + escapeHtml(card.name) + ' photo">';
    const img = art.querySelector("img");
    requestAnimationFrame(function () { img.classList.add("on"); });
    $("heroName").textContent = card.name.toUpperCase();
    $("heroGen").textContent = shortGen(card.gen).toUpperCase();
    $("heroFlavor").textContent = '"' + card.flavor + '"';
    const dots = $("heroDots");
    dots.innerHTML = featured.map(function (c, i) {
      return '<button data-hero="' + i + '" aria-label="Show ' + escapeHtml(c.name) + '"' + (i === heroIndex % featured.length ? ' class="on"' : "") + "></button>";
    }).join("");
    dots.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { heroIndex = Number(b.dataset.hero); paintHero(); });
    });
    const avatar = $("playerAvatar");
    if (avatar) avatar.textContent = card.name.slice(0, 1);
  }

  function startHero() {
    paintHero();
    if (heroTimer) return;
    heroTimer = setInterval(function () {
      heroIndex = (heroIndex + 1) % Math.max(1, heroSlots().length);
      paintHero();
    }, 5200);
  }

  function stopHero() {
    if (!heroTimer) return;
    clearInterval(heroTimer);
    heroTimer = 0;
  }

  /* ---------- title lineup ---------- */

  function renderLineup() {
    const wrap = $("titleLineup");
    if (!wrap) return;
    const members = heroSlots().slice(0, 5);
    wrap.innerHTML = members.map(function (c) {
      return '<img src="' + c.art + '" alt="" loading="lazy">';
    }).join("");
  }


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

  function shortGen(gen) {
    return gen === "1st Generation" ? "1ST GEN" : gen === "2nd Generation" ? "2ND GEN" : gen;
  }

  function stars(level, max) {
    const slots = max || 5;
    const filled = Math.max(0, Math.min(slots, Math.round(level)));
    return '<span class="stars">' + "\u2605".repeat(filled) + "\u2606".repeat(slots - filled) + "</span>";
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
    shelfSongs = songs;

    const list = $("songList");
    if (!songs.length) {
      list.innerHTML = '<div class="empty-state">No songs match "' + escapeHtml(query) + '".</div>';
      $("shelfDots").innerHTML = "";
      updateSetlist();
      renderRail();
      return;
    }
    list.innerHTML = songs.map(function (s, i) {
      const sum = bestSummary(s);
      const badges = s.difficulties.map(function (d) {
        return '<span class="diff-badge" data-diff="' + d + '">' + KLP48.DIFFICULTY_META[d].label + "</span>";
      }).join("");
      let topLevel = 0;
      s.difficulties.forEach(function (d) {
        const chart = KLP48.getChart(s.id, d);
        if (chart) topLevel = Math.max(topLevel, chart.level);
      });
      return (
        '<button class="song-row' + (i === shelfActive ? " on" : "") + '" data-song="' + s.id + '" data-pos="' + i + '">' +
          '<span class="song-cover-wrap">' +
            '<img class="song-cover" src="' + s.cover + '" alt="' + escapeHtml(s.title) + ' cover" loading="lazy">' +
            '<span class="lv-chip">LV ' + (topLevel || "?") + "</span>" +
            '<span class="play-fab"><svg><use href="#i-play"/></svg></span>' +
          "</span>" +
          '<span class="song-info">' +
            '<span class="song-name">' + escapeHtml(s.title) + "</span>" +
            '<span class="song-artist">' + escapeHtml(s.artist) + " \u00b7 " + KLP48.formatDuration(s.duration) + "</span>" +
            '<span class="song-badges">' + badges + "</span>" +
          "</span>" +
          '<span class="song-score">' +
            "<small>BEST</small><b>" + (sum.best ? sum.best.score.toLocaleString() : "\u2014") + "</b>" +
            '<small class="' + (sum.cleared ? "cleared" : "") + '">' + (sum.cleared ? "\u2713 CLEARED" : sum.plays ? sum.plays + " PLAY" + (sum.plays > 1 ? "S" : "") : "NOT PLAYED") + "</small>" +
          "</span>" +
        "</button>"
      );
    }).join("");

    list.querySelectorAll(".song-row").forEach(function (row) {
      row.addEventListener("click", function () {
        const pos = Number(row.dataset.pos);
        // Off-centre prints just slide into focus; the focused print opens the sheet.
        if (pos === shelfActive) openSongModal(row.dataset.song);
        else centerShelf(pos, true);
      });
    });

    const dots = $("shelfDots");
    dots.innerHTML = songs.map(function (s, i) {
      return '<button data-shelf="' + i + '" class="' + (i === shelfActive ? "on" : "") + '" aria-label="Show ' + escapeHtml(s.title) + '"></button>';
    }).join("");
    dots.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { centerShelf(Number(b.dataset.shelf), true); });
    });

    shelfActive = Math.min(shelfActive, songs.length - 1);
    centerShelf(shelfActive, false);
    renderRail();
  }

  /* ---------- shelf focus (taped polaroid carousel) ---------- */

  function shelfItems() {
    return Array.prototype.slice.call($("songList").querySelectorAll(".song-row"));
  }

  function centerShelf(i, smooth) {
    const items = shelfItems();
    if (!items.length) return;
    shelfActive = Math.max(0, Math.min(items.length - 1, i));
    const el = items[shelfActive];
    $("songList").scrollTo({
      left: el.offsetLeft - ($("songList").clientWidth - el.clientWidth) / 2,
      behavior: smooth ? "smooth" : "auto"
    });
    setShelfActive(shelfActive);
  }

  function setShelfActive(i) {
    shelfActive = i;
    shelfItems().forEach(function (el, n) { el.classList.toggle("on", n === i); });
    $("shelfDots").querySelectorAll("button").forEach(function (b, n) { b.classList.toggle("on", n === i); });
    const prev = $("shelfPrev");
    const next = $("shelfNext");
    prev.disabled = i <= 0;
    next.disabled = i >= shelfSongs.length - 1;
    updateSetlist();
  }

  let shelfRaf = 0;
  function onShelfScroll() {
    if (shelfRaf) return;
    shelfRaf = requestAnimationFrame(function () {
      shelfRaf = 0;
      const list = $("songList");
      const items = shelfItems();
      if (!items.length) return;
      const mid = list.scrollLeft + list.clientWidth / 2;
      let best = 0, bestDist = Infinity;
      items.forEach(function (el, n) {
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
        if (d < bestDist) { bestDist = d; best = n; }
      });
      if (best !== shelfActive) setShelfActive(best);
    });
  }

  // The setlist ticket shows the focused print's record card.
  function updateSetlist() {
    const song = shelfSongs[shelfActive];
    if (!song) {
      $("shelfBest").textContent = "\u2014";
      $("shelfAcc").textContent = "\u2014";
      $("shelfCombo").textContent = "\u2014";
      $("shelfPlays").textContent = "0";
      $("shelfStatus").textContent = "NOTHING ON THE SHELF";
      $("shelfStatus").classList.remove("cleared");
      $("shelfCount").textContent = "0 prints from the rehearsal folder";
      return;
    }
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
    $("shelfBest").textContent = best ? best.score.toLocaleString() : "\u2014";
    $("shelfAcc").textContent = best && best.accuracy ? best.accuracy.toFixed(1) + "%" : "\u2014";
    $("shelfCombo").textContent = best && best.combo ? best.combo : "\u2014";
    $("shelfPlays").textContent = plays;
    const status = $("shelfStatus");
    status.textContent = cleared ? "\u2713 CLEARED" : plays ? plays + " PLAY" + (plays > 1 ? "S" : "") + " \u00b7 NOT CLEARED" : "NOT PLAYED YET";
    status.classList.toggle("cleared", cleared);
    const count = $("shelfCount");
    if (count) count.textContent = shelfSongs.length + (shelfSongs.length === 1 ? " print" : " prints") + " from the rehearsal folder";
  }

  // Gold-trimmed rail: your strongest owned cards, padlocked slots for the rest.
  function renderRail() {
    const rail = $("shelfRail");
    if (!rail) return;
    const order = { SSR: 0, SR: 1, R: 2 };
    const owned = KLP48.Cards.POOL
      .filter(function (c) { return KLP48.Cards.owned(c.id) > 0; })
      .sort(function (a, b) {
        return order[a.rarity] - order[b.rarity] || b.appeal - a.appeal || a.name.localeCompare(b.name);
      });
    const SLOTS = 12;
    let sparkle = 0;
    const shown = owned.slice(0, SLOTS);
    shown.forEach(function (c) { sparkle += c.appeal || 0; });
    const cells = shown.map(function (c) {
      return (
        '<button class="slot r-' + c.rarity + '" data-card="' + c.id + '" title="' + escapeHtml(c.name + " [" + c.rarity + "]") + '">' +
          '<img src="' + c.art + '" alt="' + escapeHtml(c.name) + ' card" loading="lazy">' +
          '<span class="slot-r">' + c.rarity + "</span>" +
          '<span class="slot-tag">' + escapeHtml(c.name) + "</span>" +
        "</button>"
      );
    }).join("");
    const empties = new Array(Math.max(0, SLOTS - shown.length)).fill(
      '<span class="slot locked"><span class="slot-lock">&#128274;</span></span>'
    ).join("");
    rail.innerHTML = cells + empties;
    rail.querySelectorAll(".slot[data-card]").forEach(function (el) {
      el.addEventListener("click", function () { openCardModal(el.dataset.card); });
    });
    $("railCount").textContent = owned.length + "/" + KLP48.Cards.POOL.length;
    $("railSparkle").textContent = "sparkle " + sparkle.toLocaleString() + " \u00b7 display only";
  }

  /* ---------- cut-paper rainbow lettering ---------- */

  const STICKER_COLORS = ["#ff5c93", "#ffc53d", "#e8452f", "#4fb2ff", "#9d78ff", "#2fd3a3"];
  const STICKER_TILTS = [-4, 3, -2, 4, -3, 2];
  function stickerize(root) {
    (root || document).querySelectorAll(".sticker").forEach(function (el) {
      if (el.dataset.stickerized) return;
      const text = el.textContent.trim();
      if (!text) return;
      el.dataset.stickerized = "1";
      el.setAttribute("aria-label", text);
      el.textContent = "";
      let letters = 0;
      text.split("").forEach(function (ch) {
        if (ch === " ") {
          const gap = document.createElement("i");
          gap.className = "sp";
          gap.setAttribute("aria-hidden", "true");
          el.appendChild(gap);
          return;
        }
        const sp = document.createElement("i");
        sp.textContent = ch;
        sp.setAttribute("aria-hidden", "true");
        sp.style.setProperty("--c", STICKER_COLORS[letters % STICKER_COLORS.length]);
        sp.style.setProperty("--r", STICKER_TILTS[letters % STICKER_TILTS.length] + "deg");
        sp.style.setProperty("--y", (letters % 2 ? 1 : -1) + "px");
        el.appendChild(sp);
        letters++;
      });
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
          "<span>" + (chart ? chart.level : "?") + "</span>" +
          stars(chart ? chart.level : 0) +
          "<small>" + (e ? e.score.toLocaleString() : "NO SCORE") + (e && e.cleared ? " \u00b7 CLEAR" : "") + "</small>" +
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
    const stars = "\u2605".repeat(rarity.stars);
    // Locked cards keep a neutral dark wash instead of the member theme colour.
    const glow = locked
      ? '<span class="card-glow"></span>'
      : '<span class="card-glow" style="background:linear-gradient(160deg,' + card.colors[0] + '33,' + card.colors[1] + '55)"></span>';
    return (
      '<span class="card-art" style="background-image:url(' + card.art + ')"></span>' +
      glow +
      '<span class="card-rarity" style="color:' + (locked ? "#ffffff8c" : rarity.color) + '">' + card.rarity + "</span>" +
      '<span class="card-stars" style="color:' + (locked ? "#ffffff8c" : rarity.color) + '">' + stars + "</span>" +
      '<span class="card-mono" style="background:' +
        (locked ? "linear-gradient(140deg,#4b3a68,#241536)" : "linear-gradient(140deg," + card.colors[0] + "," + card.colors[1] + ")") +
      '">' + (locked ? "?" : card.name.slice(0, 1)) + "</span>" +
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
    const bar = $("cardsProgress");
    if (bar) bar.style.width = (pool.length ? ownedIds.length / pool.length * 100 : 0) + "%";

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
    $("cardModalRarity").textContent = rarity.label + " · " + "★".repeat(rarity.stars) + " · " + shortGen(card.gen);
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

    // Streak track: 7-day cycle, same bonus curve as Cards.claimDaily().
    const week = $("dailyWeek");
    const doneCount = Math.max(0, Math.min(7, daily.lastClaim ? daily.streak : 0));
    const sig = doneCount + "|" + claimable;
    if (week && sig !== weekSig) {
      weekSig = sig;
      let cells = "";
      for (let i = 0; i < 7; i++) {
        const bonus = 50 + Math.min(i * 10, 60);
        const cls = i < doneCount ? "done" : i === doneCount ? "next" : "";
        cells += '<div class="week-cell ' + cls + '"><b>' + (i < doneCount ? "\u2713" : "+" + bonus) + "</b><small>DAY " + (i + 1) + "</small></div>";
      }
      week.innerHTML = cells;
    }

    const dot = $("dailyDot");
    if (dot) dot.classList.toggle("on", claimable);
    const badge = $("dailyBadge");
    if (badge) badge.classList.toggle("on", claimable);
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
    stickerize();
    bindOptions();
    bindSaveData();

    // shelf: swipe/scroll moves focus, arrows + Enter work from the keyboard
    $("songList").addEventListener("scroll", onShelfScroll);
    $("shelfPrev").addEventListener("click", function () { centerShelf(shelfActive - 1, true); });
    $("shelfNext").addEventListener("click", function () { centerShelf(shelfActive + 1, true); });
    $("shelfGo").addEventListener("click", function () {
      const song = shelfSongs[shelfActive];
      if (song) openSongModal(song.id);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      const open = document.querySelector(".modal-backdrop.show");
      if (open && open.id !== "resultModal") open.classList.remove("show");
    });

    document.addEventListener("keydown", function (e) {
      if (currentScreen !== "library" || document.querySelector(".modal-backdrop.show")) return;
      if (e.key === "ArrowRight") { e.preventDefault(); centerShelf(shelfActive + 1, true); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); centerShelf(shelfActive - 1, true); }
      else if (e.key === "Enter") {
        const song = shelfSongs[shelfActive];
        if (song && document.activeElement === document.body) openSongModal(song.id);
      }
    });

    $("startBtn").addEventListener("click", function () { showScreen("menu"); });
    document.querySelectorAll(".tab").forEach(function (tab) {
      tab.addEventListener("click", function () { showScreen(tab.dataset.nav); });
    });
    $("heroPlayBtn").addEventListener("click", function () { showScreen("library"); });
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
    renderLineup();
    showScreen("title");
  });
})();
