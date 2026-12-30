"use strict";
// BINTANG RITMA KLP48 — app shell: screen navigation, song select, cards, options, header.
window.KLP48 = window.KLP48 || {};

(function () {
  const $ = function (id) { return document.getElementById(id); };
  const SCREENS = ["title", "favorite", "nickname", "menu", "library", "prep", "cards", "gallery", "carddetail", "shop", "profile", "game", "calibration"];
  const BACK_TARGET = { library: "menu", prep: "library", cards: "menu", gallery: "menu", carddetail: "cards", shop: "menu", profile: "menu", game: "library", calibration: "menu" };
  const LOCK_SVG = '<svg><use href="#i-lock"/></svg>';
  const MAIL_SVG =
    '<svg viewBox="0 0 64 46" aria-hidden="true">' +
      '<rect x="2" y="5" width="60" height="38" rx="2" fill="#fff" stroke="#b9c7d3" stroke-width="2"/>' +
      '<path d="M3 8l29 20L61 8" fill="none" stroke="#b9c7d3" stroke-width="2" stroke-linejoin="round"/>' +
      '<path d="M6 41l18-15M58 41L40 26" fill="none" stroke="#b9c7d3" stroke-width="1.5"/>' +
      '<path d="M32 35c-6-5-10-8-10-12a5 5 0 0110-2 5 5 0 0110 2c0 4-4 7-10 12z" fill="#e04566"/>' +
    "</svg>";
  // SSR ornaments: a sky-blue ribbon bow in the corner and a scatter of
  // four-point sparkles (gold on the frame corners, white over the art).
  const SPARKLE_D = "M0-12C1.5-4 4-1.5 12 0C4 1.5 1.5 4 0 12C-1.5 4-4 1.5-12 0C-4-1.5-1.5-4 0-12Z";
  function bowInner(c) {
    return (
        '<path d="M56 58L32 108L52 98L60 114L68 64Z" fill="' + c.a + '" stroke="' + c.stroke + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M72 58L96 108L76 98L68 114L60 64Z" fill="' + c.b + '" stroke="' + c.stroke + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M61 48C50 26 26 10 10 20C-1 30 4 56 22 62C38 67 53 57 61 48Z" fill="' + c.c + '" stroke="' + c.stroke + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M67 48C78 26 102 10 118 20C129 30 124 56 106 62C90 67 75 57 67 48Z" fill="' + c.d + '" stroke="' + c.stroke + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M52 40C40 31 26 26 15 29M76 40C88 31 102 26 113 29" fill="none" stroke="' + c.line + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M24 30C32 24 44 27 52 37" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M104 30C96 24 84 27 76 37" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M64 66C54 56 44 49 44 39C44 32 50 28 56 28C60 28 63 31 64 34C65 31 68 28 72 28C78 28 84 32 84 39C84 49 74 56 64 66Z" fill="' + c.knot + '" stroke="' + c.stroke + '" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M64 56C58 51 52 46 52 40C52 37 55 35 57.5 35C60 35 62 37 64 39C66 37 68 35 70.5 35C73 35 76 37 76 40C76 46 70 51 64 56Z" fill="' + c.knotIn + '"/>'
    );
  }
  function bowSvg(c) {
    return '<svg viewBox="0 0 128 118" aria-hidden="true">' + bowInner(c) + "</svg>";
  }
  const BOW_SVG = bowSvg({ stroke: "#4f8ec6", a: "#9fd3f5", b: "#b9dff9", c: "#c6e8fc", d: "#dcf1fe", line: "#8ec2e9", knot: "#eef8ff", knotIn: "#a5d5f6" });
  // 1st generation cards: mint & lilac ribbon bow and corner sparkles.
  const MINT_BOW = { stroke: "#a184c4", a: "#8fdcb4", b: "#a8e8c6", c: "#b7efd2", d: "#d2f8e4", line: "#7cc39b", knot: "#e9fbf1", knotIn: "#93dfb7" };
  const MINT_BOW_SVG = bowSvg(MINT_BOW);
  const SPARKLES_GEN1_SVG =
    '<svg viewBox="0 0 300 400" aria-hidden="true">' +
      '<g fill="#7fdca7" stroke="#ffffff" stroke-width="3.6" stroke-linejoin="round" paint-order="stroke fill">' +
        '<path d="' + SPARKLE_D + '" transform="translate(52 330) scale(2.1)"/>' +
        '<path d="' + SPARKLE_D + '" transform="translate(72 308) scale(.9)"/>' +
        '<path d="M74 338c6 8 10 13 10 18a10 10 0 11-20 0c0-5 4-10 10-18z" fill="#5bbd86"/>' +
      "</g>" +
    "</svg>";
  const SPARKLES_SVG =
    '<svg viewBox="0 0 300 400" aria-hidden="true">' +
      '<g fill="#ffffff" opacity=".8">' +
        '<path d="' + SPARKLE_D + '" transform="translate(218 62) scale(.95)"/>' +
        '<path d="' + SPARKLE_D + '" transform="translate(231 79) scale(.5)"/>' +
        '<path d="' + SPARKLE_D + '" transform="translate(66 92) scale(.72)"/>' +
        '<path d="' + SPARKLE_D + '" transform="translate(54 111) scale(.45)"/>' +
        '<path d="' + SPARKLE_D + '" transform="translate(232 250) scale(.72)"/>' +
        '<path d="' + SPARKLE_D + '" transform="translate(58 266) scale(.78)"/>' +
      "</g>" +
      '<g class="sparkles-corner" fill="#f8dfa2" stroke="#cfa356" stroke-width="1.6" stroke-linejoin="round">' +
        '<path d="' + SPARKLE_D + '" transform="translate(14 16) scale(.85)"/>' +
        '<path d="' + SPARKLE_D + '" transform="translate(286 16) scale(.85)"/>' +
        '<path d="' + SPARKLE_D + '" transform="translate(14 384) scale(.85)"/>' +
        '<path d="' + SPARKLE_D + '" transform="translate(286 384) scale(.85)"/>' +
      "</g>" +
    "</svg>";
  // Shop packs: free one resets daily at midnight, paid ones spend points.
  const SHOP_PACKS = {
    single: { cost: 400, cards: 3, minRarity: null, eyebrow: "SINGLE PACK OPENED", sub: "Three cards from the full roster." },
    mega: { cost: 1500, cards: 10, minRarity: "SR", eyebrow: "MEGA PACK OPENED", sub: "Ten cards, with an SR or better inside." },
    pack5: { cost: 5000, cards: 5, minRarity: null, eyebrow: "CARD PACK OPENED", sub: "Five cards from the full roster." },
    pack10: { cost: 10000, cards: 10, minRarity: null, eyebrow: "CARD PACK OPENED", sub: "Ten cards from the full roster." },
    pack30: { cost: 30000, cards: 30, minRarity: null, eyebrow: "CARD PACK OPENED", sub: "Thirty cards from the full roster." }
  };
  const DAILY_PTS_GIFT = 2500;
  const DAILY_DMD_GIFT = 5;
  // Tabs either open their own panel or share the card-pack banner.
  const SHOP_VIEW_FOR_TAB = { recommended: "cards", cards: "cards", free: "free", currency: "currency", special: "special", mystore: "mystore" };
  let currentScreen = "title";
  let screenReady = false;
  let appLoadTimer = 0;
  // Section transitions show the KLP48 loader over the current screen first.
  // Song select, stage prep and gameplay never use it.
  const APP_LOAD_EXCLUDED = { library: 1, prep: 1, game: 1, carddetail: 1 };
  const APP_LOAD_MS = 800;
  const APP_LOAD_TITLE_MS = 800;
  let selectedSongId = null;
  let selectedDifficulty = "normal";
  let listSongs = [];
  // Card browsers: MY CARDS lists owned cards, GALLERY lists the whole roster.
  // Each keeps its own filter and featured card.
  const cardViews = {
    cards: { gallery: false, filter: "all", gen: "all", featured: null },
    gallery: { gallery: true, filter: "all", gen: "all", featured: null }
  };
  const CARD_VIEW_IDS = {
    cards: {
      preview: "cardsPreview", name: "cardsSelName", meta: "cardsSelMeta",
      category: "cardsSelCategory", appeal: "cardsSelAppeal", stars: "cardsSelStars",
      power: "cardsSelPower", copies: "cardsSelCopies", bonusHead: "cardsBonusHead",
      bonusText: "cardsBonusText", viewBtn: "cardsViewBtn", studioBtn: "cardsStudioBtn",
      filters: "cardFilters", genFilters: "cardGenFilters", owned: "cardsOwned",
      total: "cardsTotal", grid: "cardGrid"
    },
    gallery: {
      preview: "galleryPreview", name: "gallerySelName", meta: "gallerySelMeta",
      category: "gallerySelCategory", appeal: "gallerySelAppeal", stars: "gallerySelStars",
      power: "gallerySelPower", copies: "gallerySelCopies", bonusHead: "galleryBonusHead",
      bonusText: "galleryBonusText", viewBtn: "galleryViewBtn", studioBtn: null,
      filters: "galleryFilters", genFilters: "galleryGenFilters", owned: "galleryOwned",
      total: "galleryTotal", grid: "galleryGrid"
    }
  };
  let cardsTab = "mine";
  let cardsRosterSort = "high";
  let unitIndex = 0;
  let unitDrafts = null; // five unit deck drafts; null = not loaded from save yet
  let unitPickSlot = -1;
  let unitSaveTimer = null;
  // Card studio: the card being upgraded, the spare copies slotted as material
  // (one id per copy) and which tap mode the bottom strip is in.
  let studioTargetId = null;
  let studioMaterials = [];
  let studioMode = "target";
  let studioMsg = "";
  let dailyCalSig = "";
  let profileReturn = "menu";
  let favoriteChoice = null;
  let favoriteGen = "all";
  let packResults = [];
  let rewardHighQueue = [];
  let rewardHighOpen = false;
  let rewardPage = 0;
  let rewardRevealed = [];
  // 10 cards per page; the pager advances to the next batch (e.g. the 20-card
  // starter pack shows 10, then the remaining 10 on page 2).
  const REWARD_PAGE_SIZE = 10;
  let rewardHighTimer = null;
  // Optional callback fired when the reward modal is dismissed (used to chain
  // multi-part pack reveals, e.g. the 20-card starter in two 10-card sessions).
  let rewardOnClose = null;
  let packStageTimer = null;
  let packStageBurstTimer = null;
  let shopTab = "cards";
  let modalCardId = null;
  let cardDetailReturn = "cards";

  /* ---------- lobby background music ---------- */

  // Plays on the title/lobby/profile/collection screens; silent on the song
  // select, stage prep, touch calibration and live gameplay screens.
  const BGM_ALLOWED = { nickname: 1, favorite: 1, menu: 1, shop: 1, cards: 1, gallery: 1, carddetail: 1, profile: 1 };

  function introStillShowing() {
    const film = $("introFilm");
    return !!film && !film.hidden && !film.classList.contains("out");
  }

  // iOS ignores HTMLMediaElement.volume, so route the BGM and UI click sounds
  // through Web Audio gain nodes (created on the first user gesture). Other
  // browsers also use the gain node once it exists, keeping one volume path.
  let soundCtx = null;
  const audioGains = {};

  function soundContext() {
    if (soundCtx) return soundCtx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try {
      soundCtx = new Ctx();
      if (navigator.audioSession && navigator.audioSession.type !== "playback") {
        navigator.audioSession.type = "playback";
      }
    } catch (err) { soundCtx = null; }
    return soundCtx;
  }

  function routeAudio(id) {
    const el = $(id);
    if (!el) return;
    if (audioGains[id]) return;
    const ctx = soundContext();
    if (!ctx) return;
    try {
      const src = ctx.createMediaElementSource(el);
      const gain = ctx.createGain();
      src.connect(gain);
      gain.connect(ctx.destination);
      el.volume = 1;
      audioGains[id] = gain;
    } catch (err) { /* fall back to element volume */ }
  }

  function applyOneVolume(id, key, base) {
    const el = $(id);
    if (!el) return;
    const v = KLP48.Save.volume(key) * base;
    const gain = audioGains[id];
    if (gain) gain.gain.value = v;
    else el.volume = Math.max(0, Math.min(1, v));
  }

  // Push the saved volume sliders onto the shared audio elements.
  function applyAudioVolumes() {
    applyOneVolume("bgmAudio", "bgm", 0.5);
    applyOneVolume("uiClickAudio", "touch", 1);
    applyOneVolume("cardRevealAudio", "touch", 1);
    applyOneVolume("packRipAudio", "touch", 1);
  }

  // Low-latency short-SFX playback. HTMLAudioElement restart (currentTime=0 +
  // play()) lags noticeably on rapid taps, so we decode the clip once into an
  // AudioBuffer and fire it through a BufferSource, which starts instantly and
  // handles overlapping taps. The element path stays as a fallback until the
  // buffer is decoded (and when Web Audio is unavailable).
  const sfxBuffers = {};
  const sfxGains = {};
  const sfxDecoding = {};
  const SFX_IDS = ["uiClickAudio", "cardRevealAudio", "volumePreviewAudio", "packRipAudio"];

  function sfxGain(id) {
    const ctx = soundContext();
    if (!ctx) return null;
    if (sfxGains[id]) return sfxGains[id];
    try {
      const g = ctx.createGain();
      g.connect(ctx.destination);
      sfxGains[id] = g;
    } catch (err) { return null; }
    return sfxGains[id];
  }

  function ensureSfxBuffer(id) {
    if (sfxBuffers[id] || sfxDecoding[id]) return;
    const el = $(id);
    const ctx = soundContext();
    if (!el || !el.src || !ctx) return;
    sfxDecoding[id] = true;
    fetch(el.src).then(function (r) {
      if (!r.ok) throw new Error("bad response");
      return r.arrayBuffer();
    }).then(function (ab) {
      ctx.decodeAudioData(ab, function (decoded) {
        sfxBuffers[id] = decoded;
        sfxDecoding[id] = false;
      }, function () { sfxDecoding[id] = false; });
    }).catch(function () { sfxDecoding[id] = false; });
  }

  // Returns true when the sound was played via Web Audio.
  function playSfx(id, key, base) {
    const ctx = soundContext();
    const buf = sfxBuffers[id];
    if (!ctx || !buf) return false;
    const g = sfxGain(id);
    if (!g) return false;
    try {
      g.gain.value = Math.max(0, Math.min(1, KLP48.Save.volume(key) * base));
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      src.start(0);
    } catch (err) { return false; }
    return true;
  }

  // Vibration feedback shared by gameplay, calibration and the settings test.
  // Browsers without the Vibration API (iOS Safari) report false instead of
  // throwing so the option can explain itself.
  let lastHapticAt = 0;
  function haptic(pattern) {
    if (!KLP48.Save || !KLP48.Save.data || !KLP48.Save.data.settings.vibration) return false;
    if (!navigator || typeof navigator.vibrate !== "function") return false;
    const now = Date.now();
    if (now - lastHapticAt < 25) return false;
    lastHapticAt = now;
    try {
      return navigator.vibrate(pattern);
    } catch (err) {
      return false;
    }
  }
  KLP48.haptic = haptic;
  KLP48.hapticsSupported = function () {
    return !!(navigator && typeof navigator.vibrate === "function");
  };
  function syncVibrationOption() {
    const toggle = $("vibrationToggle");
    const hint = $("vibrationHint");
    if (!toggle) return;
    const supported = KLP48.hapticsSupported();
    toggle.disabled = !supported;
    if (hint) {
      hint.textContent = supported
        ? "Short vibration on hits and misses (supported devices)."
        : "Vibration is not supported by this browser.";
    }
  }

  // Unlock/resume the shared Web Audio context and wire the gain nodes from a
  // user gesture (iOS keeps a context suspended until then).
  function unlockAppAudio() {
    const ctx = soundContext();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      try {
        const p = ctx.resume();
        if (p && p.catch) p.catch(function () {});
      } catch (err) { /* ignore */ }
    }
    routeAudio("bgmAudio");
    routeAudio("uiClickAudio");
    routeAudio("volumePreviewAudio");
    routeAudio("cardRevealAudio");
    routeAudio("packRipAudio");
    applyAudioVolumes();
    for (let i = 0; i < SFX_IDS.length; i++) ensureSfxBuffer(SFX_IDS[i]);
  }

  document.addEventListener("pointerdown", unlockAppAudio, true);
  document.addEventListener("touchstart", unlockAppAudio, true);
  document.addEventListener("keydown", unlockAppAudio, true);
  document.addEventListener("click", unlockAppAudio, true);

  // The pack-reveal flourish played each time a card back is flipped. Throttled
  // so "reveal all" (which flips every card in one synchronous loop) fires a
  // single sound instead of a stack of overlapping ones.
  let lastRevealSoundAt = 0;
  function playCardRevealSound() {
    const el = $("cardRevealAudio");
    if (!el) return;
    const now = Date.now();
    if (now - lastRevealSoundAt < 90) return;
    lastRevealSoundAt = now;
    unlockAppAudio();
    if (playSfx("cardRevealAudio", "touch", 1)) return;
    routeAudio("cardRevealAudio");
    applyOneVolume("cardRevealAudio", "touch", 1);
    try {
      el.currentTime = 0;
      const played = el.play();
      if (played && played.catch) played.catch(function () { /* autoplay blocked */ });
    } catch (err) { /* ignore */ }
  }

  // The rip flourish plays once when the pack is tapped open (the burst).
  function playPackRipSound() {
    const el = $("packRipAudio");
    if (!el) return;
    unlockAppAudio();
    if (playSfx("packRipAudio", "touch", 1)) return;
    routeAudio("packRipAudio");
    applyOneVolume("packRipAudio", "touch", 1);
    try {
      el.currentTime = 0;
      const played = el.play();
      if (played && played.catch) played.catch(function () { /* autoplay blocked */ });
    } catch (err) { /* ignore */ }
  }

  function syncBgm() {
    const el = $("bgmAudio");
    if (!el) return;
    unlockAppAudio();
    const allow = !!BGM_ALLOWED[currentScreen] && !introStillShowing() && !document.hidden;
    if (allow) {
      if (el.paused) {
        try {
          const played = el.play();
          if (played && played.catch) played.catch(function () {});
        } catch (err) { /* ignore */ }
      }
    } else if (!el.paused) {
      try { el.pause(); } catch (err) { /* ignore */ }
    }
  }

  // Backgrounding the app silences the standby preview (and intro sound) so
  // song-select music never keeps playing after the player leaves the game.
  function silenceScreenAudio() {
    const preview = $("previewAudio");
    if (preview && !preview.paused) { try { preview.pause(); } catch (err) { /* ignore */ } }
    const intro = $("introAudio");
    if (intro && !intro.paused) { try { intro.pause(); } catch (err) { /* ignore */ } }
    const introVideo = $("introVideo");
    if (introVideo && !introVideo.paused) { try { introVideo.pause(); } catch (err) { /* ignore */ } }
  }
  document.addEventListener("visibilitychange", function () {
    syncBgm();
    if (document.visibilityState === "hidden") silenceScreenAudio();
    else if (currentScreen === "library" || currentScreen === "prep") startPreview(currentSong());
  });
  window.addEventListener("pagehide", function () {
    stopPreview();
    silenceScreenAudio();
    ["bgmAudio", "songAudio"].forEach(function (id) {
      const el = $(id);
      if (el && !el.paused) { try { el.pause(); } catch (err) { /* ignore */ } }
    });
  });
  document.addEventListener("pointerdown", syncBgm, true);
  document.addEventListener("keydown", syncBgm, true);

  /* ---------- navigation ---------- */

  function applyScreen(name) {
    if (currentScreen === "game" && name !== "game") KLP48.Game.stop();
    if (currentScreen === "calibration" && name !== "calibration") stopCalibRun();
    currentScreen = name;
    document.body.dataset.screen = name;
    SCREENS.forEach(function (s) {
      const el = $("screen-" + s);
      if (el) el.classList.toggle("active", s === name);
    });
    $("backBtn").hidden = !BACK_TARGET[name];
    $("optionBtn").hidden = name === "game";
    if (name !== "library" && name !== "prep") stopPreview();
    if (name === "favorite") renderFavoriteSelect();
    if (name === "nickname") renderNickname();
    if (name === "library") renderLibrary();
    if (name === "prep") {
      renderStagePrep();
      startPreview(currentSong());
    }
    if (name === "cards") renderCards();
    if (name === "gallery") renderGallery();
    if (name === "shop") renderShop();
    if (name === "profile") renderProfile();
    if (name === "calibration") renderCalibration();
    if (name === "menu") paintHero();
    if (name !== "game") refreshHeader();
    window.scrollTo(0, 0);
    syncBgm();
  }

  function showScreen(name) {
    if (!SCREENS.includes(name)) return;
    if (!screenReady) {
      screenReady = true;
      applyScreen(name);
      return;
    }
    if (name === currentScreen) { applyScreen(name); return; }
    if (appLoadTimer) return;
    const loader = $("appLoad");
    if (!loader || APP_LOAD_EXCLUDED[currentScreen] || APP_LOAD_EXCLUDED[name]) {
      applyScreen(name);
      return;
    }
    const wait = currentScreen === "title" ? APP_LOAD_TITLE_MS : APP_LOAD_MS;
    loader.hidden = false;
    appLoadTimer = setTimeout(function () {
      appLoadTimer = 0;
      loader.hidden = true;
      applyScreen(name);
    }, wait);
  }

  /* ---------- fan level (XP from plays, points and cards) ---------- */

  function ownedCardCount() {
    return KLP48.Cards.POOL.filter(function (c) { return KLP48.Cards.owned(c.id) > 0; }).length;
  }

  function fanLevel() {
    const s = KLP48.Save.data;
    const xp = (s.stats.xp || 0) + s.stats.totalPlays * 30 + Math.floor(s.points / 10) + ownedCardCount() * 40;
    const NEED = 300;
    return { level: 1 + Math.floor(xp / NEED), pct: Math.round((xp % NEED) / NEED * 100) };
  }

  function topBestScore() {
    let best = 0;
    const scores = KLP48.Save.data.bestScores;
    for (const songId in scores) {
      for (const d in scores[songId]) best = Math.max(best, scores[songId][d].score || 0);
    }
    return best;
  }

  // The top-bar badge shows the oshi once one is picked.
  function avatarLetter() {
    const oshi = KLP48.Save.data.profile.oshi;
    if (oshi) return oshi.slice(0, 1).toUpperCase();
    return "K";
  }

  function updateAvatar() {
    const avatar = $("playerAvatar");
    if (avatar) avatar.textContent = avatarLetter();
    const libAvatar = $("libAvatar");
    if (libAvatar) libAvatar.textContent = avatarLetter();
    const lobbyAvatar = $("lobbyAvatar");
    if (lobbyAvatar) lobbyAvatar.textContent = avatarLetter();
    const cardsAvatar = $("cardsAvatar");
    if (cardsAvatar) cardsAvatar.textContent = avatarLetter();
    const galleryAvatar = $("galleryAvatar");
    if (galleryAvatar) galleryAvatar.textContent = avatarLetter();
    const prepAvatar = $("prepAvatar");
    if (prepAvatar) prepAvatar.textContent = avatarLetter();
    const extras = ["shopAvatar", "profileHdrAvatar", "calibAvatar", "mailboxAvatar"];
    extras.forEach(function (id) {
      const el = $(id);
      if (el) el.textContent = avatarLetter();
    });
  }

  function refreshHeader() {
    const points = KLP48.Save.points();
    $("pointsValue").textContent = points.toLocaleString();
    const diamonds = KLP48.Save.diamonds();
    const diamondsValue = $("diamondsValue");
    if (diamondsValue) diamondsValue.textContent = diamonds.toLocaleString();
    const gems = KLP48.Save.gems();
    const gemsValue = $("gemsValue");
    if (gemsValue) gemsValue.textContent = gems.toLocaleString();
    ["lobbyDiamonds", "libDiamonds", "prepDiamonds", "calibDiamonds", "shopDiamonds",
      "cardsDiamonds", "galleryDiamonds", "profileHdrDiamonds", "mailboxDiamonds"].forEach(function (id) {
      const el = $(id);
      if (el) el.textContent = diamonds.toLocaleString();
    });
    const libPoints = $("libPoints");
    if (libPoints) libPoints.textContent = points.toLocaleString();
    const lobbyPoints = $("lobbyPoints");
    if (lobbyPoints) lobbyPoints.textContent = points.toLocaleString();
    const cardsPoints = $("cardsPoints");
    if (cardsPoints) cardsPoints.textContent = points.toLocaleString();
    const galleryPoints = $("galleryPoints");
    if (galleryPoints) galleryPoints.textContent = points.toLocaleString();
    const prepPoints = $("prepPoints");
    if (prepPoints) prepPoints.textContent = points.toLocaleString();
    ["shopPoints", "profileHdrPoints", "calibPoints", "mailboxPoints"].forEach(function (id) {
      const el = $(id);
      if (el) el.textContent = points.toLocaleString();
    });
    const owned = ownedCardCount();
    const total = KLP48.Cards.POOL.length;
    const headerCards = $("headerCards");
    if (headerCards) headerCards.textContent = owned + "/" + total;
    const libCards = $("libCards");
    if (libCards) libCards.textContent = owned + "/" + total;
    const lobbyCards = $("lobbyCards");
    if (lobbyCards) lobbyCards.textContent = owned + "/" + total;
    const cardsCards = $("cardsCards");
    if (cardsCards) cardsCards.textContent = owned + " / " + total;
    const galleryCards = $("galleryCards");
    if (galleryCards) galleryCards.textContent = owned + " / " + total;
    const prepCards = $("prepCards");
    if (prepCards) prepCards.textContent = owned + " / " + total;
    ["shopCards", "profileHdrCards", "calibCards", "mailboxCards"].forEach(function (id) {
      const el = $(id);
      if (el) el.textContent = owned + " / " + total;
    });
    const lv = fanLevel();
    const lvEl = $("playerLevel");
    if (lvEl) lvEl.textContent = "LV " + lv.level;
    const libLevel = $("libLevel");
    if (libLevel) libLevel.textContent = "LV " + lv.level;
    const lobbyLevel = $("lobbyLevel");
    if (lobbyLevel) lobbyLevel.textContent = "LV " + lv.level;
    const cardsLevel = $("cardsLevel");
    if (cardsLevel) cardsLevel.textContent = "LV " + lv.level;
    const galleryLevel = $("galleryLevel");
    if (galleryLevel) galleryLevel.textContent = "LV " + lv.level;
    const prepLevel = $("prepLevel");
    if (prepLevel) prepLevel.textContent = "LV " + lv.level;
    ["shopLevel", "profileHdrLevel", "calibLevel", "mailboxLevel"].forEach(function (id) {
      const el = $(id);
      if (el) el.textContent = "LV " + lv.level;
    });
    const lvBar = $("levelBar");
    if (lvBar) lvBar.style.width = lv.pct + "%";
    updateAvatar();
  }
  KLP48.refreshHeader = refreshHeader;

  /* ---------- first-run favorite member picker ---------- */

  function favoriteGenOf(member) {
    const card = KLP48.Cards.POOL.find(function (c) { return c.name === member; });
    return card && card.gen === "2nd Generation" ? "2nd" : "1st";
  }

  function paintFavoriteGenTabs() {
    const tabs = $("favGens");
    if (!tabs) return;
    const all = $("favGenAll");
    if (all) all.textContent = "ALL";
    tabs.querySelectorAll(".fav-gen").forEach(function (tab) {
      const on = tab.dataset.gen === favoriteGen;
      tab.classList.toggle("is-selected", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  function paintFavoriteOk() {
    const ok = $("favOkBtn");
    if (!ok) return;
    ok.disabled = !favoriteChoice;
  }

  function paintFavoriteSelected() {
    const img = $("favSelectedImg");
    const name = $("favSelectedName");
    if (!img || !name) return;
    const member = favoriteChoice && KLP48.MEMBERS.indexOf(favoriteChoice) >= 0 ? favoriteChoice : null;
    if (!member) {
      img.removeAttribute("src");
      img.alt = "";
      name.textContent = "PICK A MEMBER";
      return;
    }
    const card = KLP48.Cards.POOL.find(function (c) { return c.name === member && c.rarity === "SSR"; });
    if (card) {
      img.src = card.art;
      img.alt = member;
    } else {
      img.removeAttribute("src");
      img.alt = "";
    }
    name.textContent = member.toUpperCase() + " \u00b7 " + (favoriteGenOf(member) === "2nd" ? "2ND" : "1ST") + " GEN";
  }

  /* ---------- onboarding: nickname before the favourite pick ---------- */

  const NICK_MIN = 2;
  const NICK_MAX = 12;

  function cleanNickname(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function nickValid(name) {
    return name.length >= NICK_MIN && name.length <= NICK_MAX;
  }

  function paintNickname() {
    const input = $("nickInput");
    const next = $("nickNextBtn");
    if (!input || !next) return;
    next.disabled = !nickValid(cleanNickname(input.value));
  }

  function renderNickname() {
    const input = $("nickInput");
    if (!input) return;
    const prof = KLP48.Save.data.profile;
    input.value = prof.nameSet ? prof.name : "";
    $("nickError").textContent = "";
    paintNickname();
    setTimeout(function () {
      if (currentScreen === "nickname") input.focus({ preventScroll: true });
    }, 60);
  }

  function submitNickname() {
    const input = $("nickInput");
    if (!input) return;
    const name = cleanNickname(input.value);
    if (!nickValid(name)) {
      $("nickError").textContent = "USE " + NICK_MIN + " TO " + NICK_MAX + " CHARACTERS.";
      input.focus();
      return;
    }
    const prof = KLP48.Save.data.profile;
    prof.name = name;
    prof.nameSet = true;
    KLP48.Save.save();
    $("nickError").textContent = "";
    showScreen(prof.favoritePicked ? "menu" : "favorite");
  }

  // START lands on nickname for a brand-new player, then the oshi picker.
  function afterStartScreen() {
    const prof = KLP48.Save.data.profile;
    if (!prof.nameSet) return "nickname";
    return prof.favoritePicked ? "menu" : "favorite";
  }

  // The login passport pops on every session. For a returning player it opens
  // as soon as the menu settles; for a first-timer it is deferred until the
  // starter pack reveal is dismissed. The delay clears the section loader so
  // the popup never renders underneath it.
  function scheduleLoginDaily() {
    setTimeout(function () { openDaily("checkin"); }, APP_LOAD_TITLE_MS + 260);
  }

  // Landscape pickers fit every card on screen without orphan gaps: pick the
  // column count that gives the largest even-row card layout inside the grid.
  function layoutFavoriteGrid() {
    const grid = $("favGrid");
    if (!grid) return;
    const count = grid.querySelectorAll(".fav-card").length;
    const shortLandscape = window.matchMedia("(max-height: 600px) and (orientation: landscape)").matches;
    if (!shortLandscape || !count) {
      grid.style.removeProperty("--fav-cols");
      grid.style.removeProperty("--fav-card-w");
      return;
    }
    const box = grid.getBoundingClientRect();
    const css = getComputedStyle(grid);
    const innerW = box.width - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
    const innerH = box.height - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
    const colGap = 6;
    const rowGap = 5;
    // Previous width-first layout: even rows that fit vertically, else 10 cols.
    let baseCols = 10;
    let baseWidth = (box.width - colGap * 9) / 10;
    let baseFound = 0;
    for (let c = 1; c <= count; c++) {
      if (count % c !== 0) continue;
      const rows = count / c;
      const w = (box.width - colGap * (c - 1)) / c;
      if (w >= 52 && w * 1.5 * rows + rowGap * (rows - 1) <= box.height + 1 && w > baseFound) {
        baseFound = w;
        baseCols = c;
        baseWidth = w;
      }
    }
    // Height-aware layout: largest card that fills both dimensions evenly.
    let cols = baseCols;
    let width = baseWidth;
    let fixedWidth = false;
    let best = 0;
    for (let c = 1; c <= count; c++) {
      if (count % c !== 0) continue;
      const rows = count / c;
      const byWidth = (innerW - colGap * (c - 1)) / c;
      const byHeight = ((innerH - rowGap * (rows - 1)) / rows) / 1.5;
      const w = Math.min(byWidth, byHeight);
      if (w < 52 || w <= best) continue;
      best = w;
      if (w > baseWidth + 0.5) {
        cols = c;
        width = w;
        fixedWidth = byHeight < byWidth - 0.5;
      }
    }
    const exact = Math.floor(width * 100) / 100;
    grid.style.setProperty("--fav-cols", String(cols));
    grid.style.setProperty("--fav-card-w", fixedWidth ? exact + "px" : "1fr");
  }

  // Shown once after START, before the home lobby. The chosen member becomes
  // the profile oshi, so the lobby hero, avatar and stage bonus follow it.
  function renderFavoriteSelect() {
    const grid = $("favGrid");
    if (!grid) return;
    const saved = KLP48.Save.data.profile.oshi;
    if (!favoriteChoice || KLP48.MEMBERS.indexOf(favoriteChoice) < 0) {
      favoriteChoice = saved && KLP48.MEMBERS.indexOf(saved) >= 0 ? saved : KLP48.MEMBERS[0];
    }
    if (favoriteGen !== "all" && favoriteGen !== "1st" && favoriteGen !== "2nd") favoriteGen = "all";
    paintFavoriteGenTabs();
    paintFavoriteOk();
    paintFavoriteSelected();
    const members = KLP48.MEMBERS.filter(function (m) {
      return favoriteGen === "all" || favoriteGenOf(m) === favoriteGen;
    });
    if (favoriteGen === "all") {
      members.sort(function (a, b) { return a.localeCompare(b, "en", { sensitivity: "base" }); });
    }
    grid.setAttribute("aria-label", favoriteGen === "all" ? "KLP48 members" : "KLP48 " + (favoriteGen === "1st" ? "1st" : "2nd") + " generation members");
    grid.innerHTML = members.map(function (member) {
      const on = member === favoriteChoice;
      const card = KLP48.Cards.POOL.find(function (c) { return c.name === member; });
      return (
        '<button class="fav-card' + (on ? " is-selected" : "") + '" type="button" role="radio" aria-checked="' + on + '"' +
        ' data-member="' + escapeHtml(member) + '" aria-label="' + escapeHtml(member) + '">' +
          '<span class="fav-card-art' + (card ? " has-img" : "") + '">' +
            (card ? '<img class="fav-card-img" src="' + card.art + '" alt="" loading="lazy">' : "") +
            '<span class="fav-card-mono" aria-hidden="true">' + escapeHtml(member.slice(0, 1)) + "</span>" +
            '<span class="fav-card-oshi">OSHI</span>' +
          "</span>" +
          '<span class="fav-card-foot"><b>' + escapeHtml(member.toUpperCase()) + "</b></span>" +
        "</button>"
      );
    }).join("");
    layoutFavoriteGrid();
  }

  function selectFavoriteGen(gen) {
    if (gen !== "all" && gen !== "1st" && gen !== "2nd") return;
    favoriteGen = gen;
    renderFavoriteSelect();
  }

  function selectFavorite(member) {
    if (KLP48.MEMBERS.indexOf(member) < 0) return;
    if (favoriteGen !== "all" && favoriteGenOf(member) !== favoriteGen) return;
    favoriteChoice = member;
    const grid = $("favGrid");
    if (!grid) return;
    grid.querySelectorAll(".fav-card").forEach(function (card) {
      const on = card.dataset.member === member;
      card.classList.toggle("is-selected", on);
      card.setAttribute("aria-checked", on ? "true" : "false");
    });
    paintFavoriteOk();
    paintFavoriteSelected();
  }

  function confirmFavorite() {
    if (!favoriteChoice || KLP48.MEMBERS.indexOf(favoriteChoice) < 0) return;
    const prof = KLP48.Save.data.profile;
    prof.oshi = favoriteChoice;
    prof.favoritePicked = true;
    KLP48.Save.save();
    showScreen("menu");
    if (!prof.starterPackGiven) {
      prof.starterPackGiven = true;
      // One 20-card rip. The reveal grid shows 10 cards per page, so the player
      // pages through all 20 in a single session. No points/diamonds are granted.
      const all = KLP48.Cards.openPack(20, null, KLP48.Cards.STARTER_WEIGHTS, KLP48.Cards.FREE_POOL);
      refreshHeader();
      openRewardModal({ points: 0, cards: all }, {
        eyebrow: "STARTER PACK OPENED",
        noSub: true,
        pack: true,
        noEyebrow: true,
        // First play: the passport shows once the starter pack is dismissed.
        onClose: scheduleLoginDaily
      });
    } else {
      scheduleLoginDaily();
    }
  }

  /* ---------- home hero (the oshi picked in the profile) ---------- */

  // The lobby puts the player's favourite member on stage. Before an oshi is
  // picked it falls back to the first SSR in the pool so the stage is never empty.
  function heroCard() {
    const pool = KLP48.Cards.POOL;
    const oshi = KLP48.Save.data.profile.oshi;
    const picked = oshi && pool.find(function (c) { return c.name === oshi && c.rarity === "SSR"; });
    return picked || pool.find(function (c) { return c.rarity === "SSR"; }) || null;
  }

  // Free pack promo card at the bottom of the lobby: truthful ready/countdown state.
  function paintLobbyFree() {
    const title = $("lobbyPromoTitle");
    const label = $("lobbyPromoLabel");
    const view = $("lobbyPromoRibbon");
    if (!title) return;
    const left = freePackLeft();
    const ready = left <= 0;
    if (label) label.textContent = ready ? "FREE PACK READY" : "NEXT PACK IN";
    title.textContent = ready ? "OPEN NOW" : clockText(left);
    if (view) view.textContent = ready ? "OPEN PACK" : "VIEW PACK";
    const dot = document.querySelector("#tileDaily .lobby-dot");
    if (dot) dot.hidden = !KLP48.Cards.canClaim();
    paintMailboxDot();
  }

  function paintHero() {
    const card = heroCard();
    if (!card) return;
    const art = $("heroArt");
    art.innerHTML = '<img src="' + card.art + '" alt="' + escapeHtml(card.name) + ' photo">';
    const img = art.querySelector("img");
    requestAnimationFrame(function () { img.classList.add("on"); });
    $("heroName").textContent = card.name.toUpperCase();
    paintLobbyFree();
    updateAvatar();
  }

  /* ---------- song select ---------- */

  function shortGen(gen) {
    // The 8 Green Flash members are still active 1st-generation members, so the
    // internal "Graduated" value must never surface as that word in the UI.
    return gen === "1st Generation" || gen === "Graduated" ? "1ST GEN" : gen === "2nd Generation" ? "2ND GEN" : gen;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function bestScore(song) {
    let best = null;
    song.difficulties.forEach(function (d) {
      const e = KLP48.Save.entry(song.id, d);
      if (e && (!best || e.score > best.score)) best = e;
    });
    return best;
  }

  function currentSong() {
    return selectedSongId ? KLP48.getSong(selectedSongId) : null;
  }

  // Hardest published chart level for a song, used by the difficulty sort.
  function songMaxLevel(song) {
    let max = 0;
    song.difficulties.forEach(function (d) {
      const chart = KLP48.getChart(song.id, d);
      if (chart && chart.level > max) max = chart.level;
    });
    return max;
  }

  function filteredSongs() {
    const query = $("songSearch").value.trim().toLowerCase();
    const sort = $("songSort").value;
    return KLP48.SONGS.filter(function (s) {
      return !query || s.title.toLowerCase().includes(query) || s.artist.toLowerCase().includes(query);
    }).slice().sort(function (a, b) {
      if (sort === "za") return b.title.localeCompare(a.title);
      if (sort === "bpm-asc") return a.bpm - b.bpm || a.title.localeCompare(b.title);
      if (sort === "bpm-desc") return b.bpm - a.bpm || a.title.localeCompare(b.title);
      if (sort === "diff-asc") return songMaxLevel(a) - songMaxLevel(b) || a.title.localeCompare(b.title);
      if (sort === "diff-desc") return songMaxLevel(b) - songMaxLevel(a) || a.title.localeCompare(b.title);
      return a.title.localeCompare(b.title);
    });
  }

  // One card per song: colour band (single + duration / bpm or featured),
  // title, artist, cleared diamonds and a play marker on the selected row.
  function rowHtml(song) {
    const diamonds = song.difficulties.map(function (d) {
      const e = KLP48.Save.entry(song.id, d);
      return "<i" + (e && e.cleared ? ' class="on"' : "") + "></i>";
    }).join("");
    const on = song.id === selectedSongId;
    const bandLeft = (song.single || song.artist) + " \u00b7 " + KLP48.formatDuration(song.duration);
    const bandRight = song.featured ? "\u2665 FEATURED" : "";
    return (
      '<button class="song-row' + (on ? " on" : "") + (song.featured ? " is-featured" : "") + '" data-song="' + song.id + '" role="option" aria-selected="' + (on ? "true" : "false") + '">' +
        '<span class="row-band">' +
          '<span class="row-band-left">' + escapeHtml(bandLeft) + "</span>" +
          '<span class="row-band-right">' + escapeHtml(bandRight) + "</span>" +
        "</span>" +
        '<span class="row-body">' +
          '<span class="row-main">' +
            '<span class="row-title">' + escapeHtml(song.title) + "</span>" +
          "</span>" +
          '<span class="row-side">' +
            '<span class="row-diamonds">' + diamonds + "</span>" +
            '<span class="row-play" aria-hidden="true"><svg><use href="#i-play"/></svg></span>' +
          "</span>" +
        "</span>" +
      "</button>"
    );
  }

  /* ---------- library preview (standby clip; default 0:25 → 0:40) ---------- */

  const PREVIEW_START = 25;
  const PREVIEW_END = 40;
  let previewSongId = "";
  let previewFrom = PREVIEW_START;
  let previewTo = PREVIEW_END;

  // Plays the standby snippet while a song is selected in the library. The
  // game has its own audio element, so a preview never fights the stage track.
  // Songs may override the window with previewStart / previewEnd.
  function startPreview(song) {
    const el = $("previewAudio");
    if (!el || !song) return;
    previewFrom = typeof song.previewStart === "number" ? song.previewStart : PREVIEW_START;
    previewTo = typeof song.previewEnd === "number" ? song.previewEnd : PREVIEW_END;
    if (previewSongId === song.id) {
      if (el.paused) el.play().catch(function () { /* autoplay blocked */ });
      return;
    }
    previewSongId = song.id;
    el.volume = 0.55;
    if (el.dataset.song !== song.id) {
      el.dataset.song = song.id;
      el.src = song.audio;
    }
    function play() {
      try { el.currentTime = previewFrom; } catch (err) { /* not seekable yet */ }
      const started = el.play();
      if (started && started.catch) started.catch(function () { /* autoplay blocked */ });
    }
    if (el.readyState >= 1) play();
    else {
      el.addEventListener("loadedmetadata", function onMeta() {
        el.removeEventListener("loadedmetadata", onMeta);
        play();
      });
    }
  }

  function stopPreview() {
    const el = $("previewAudio");
    if (!el) return;
    el.pause();
    previewSongId = "";
  }

  // Keep the standby clip inside its window; loop from the end back to the start.
  (function () {
    const el = $("previewAudio");
    if (!el) return;
    el.addEventListener("timeupdate", function () {
      if (this.currentTime >= previewTo) {
        try { this.currentTime = previewFrom; } catch (err) { /* ignore */ }
      }
    });
  })();

  function renderLibrary() {
    const songs = filteredSongs();
    listSongs = songs;
    $("libCount").textContent = songs.length + (songs.length === 1 ? " song" : " songs");

    const list = $("songList");
    if (!songs.length) {
      list.innerHTML = '<div class="empty-state">No songs match "' + escapeHtml($("songSearch").value.trim()) + '".</div>';
      renderDetail(null);
      return;
    }
    if (!songs.some(function (s) { return s.id === selectedSongId; })) selectedSongId = songs[0].id;

    list.innerHTML = songs.map(rowHtml).join("");
    list.querySelectorAll(".song-row").forEach(function (row) {
      row.addEventListener("click", function () { selectSong(row.dataset.song, false); });
    });
    const song = currentSong();
    renderDetail(song);
    if (song) startPreview(song);
  }

  function selectSong(songId, scroll) {
    const song = KLP48.getSong(songId);
    if (!song) return;
    selectedSongId = songId;
    $("songList").querySelectorAll(".song-row").forEach(function (row) {
      const on = row.dataset.song === songId;
      row.classList.toggle("on", on);
      row.setAttribute("aria-selected", on ? "true" : "false");
      if (on && scroll) row.scrollIntoView({ block: "nearest" });
    });
    renderDetail(song);
    startPreview(song);
  }

  function selectDifficulty(diff) {
    const song = currentSong();
    if (!song || !song.difficulties.includes(diff)) return;
    selectedDifficulty = diff;
    renderDetail(song);
  }

  // Song goals: one real goal per difficulty, driven by the saved clear flags.
  function openGoals() {
    const song = currentSong();
    if (!song) return;
    $("goalsEyebrow").textContent = "SONG GOALS";
    $("goalsTitle").textContent = song.title;
    $("goalsSub").textContent = "Clear each difficulty to claim its first-clear KLP48 card reward.";
    $("goalsList").innerHTML = song.difficulties.map(function (d) {
      const meta = KLP48.DIFFICULTY_META[d];
      const e = KLP48.Save.entry(song.id, d);
      const done = !!(e && e.cleared);
      const chart = KLP48.getChart(song.id, d);
      return (
        '<div class="goal-row' + (done ? " is-done" : "") + '">' +
          '<span class="goal-ico" style="--goal-color:' + meta.color + '"><svg aria-hidden="true"><use href="#' + (done ? "i-star" : "i-play") + '"/></svg></span>' +
          '<div class="goal-body"><b>Clear ' + meta.label + "</b>" +
            "<small>Lv " + (chart ? chart.level : "\u2014") + " \u00b7 " + (done ? "Cleared \u2014 card reward claimed" : "First clear: 1 KLP48 card") + "</small></div>" +
          '<span class="goal-state">' + (done ? "DONE" : "OPEN") + "</span>" +
        "</div>"
      );
    }).join("");
    $("goalsModal").classList.add("show");
  }

  // Right-hand plate: difficulty tabs, jacket, staged member, record and START LIVE.
  function renderDetail(song) {
    const play = $("playSongBtn");
    if (!song) {
      $("diffTabs").innerHTML = "";
      $("detailCover").removeAttribute("src");
      $("detailCover").alt = "";
      $("detailTitle").textContent = "\u2014";
      $("detailSub").textContent = "";
      $("detailBest").textContent = "\u2014";
      $("detailAcc").textContent = "\u2014";
      $("detailCombo").textContent = "\u2014";
      $("detailPlays").textContent = "0";
      play.disabled = true;
      return;
    }
    if (!song.difficulties.includes(selectedDifficulty)) selectedDifficulty = song.difficulties[0];
    const chart = KLP48.getChart(song.id, selectedDifficulty);

    $("diffTabs").innerHTML = song.difficulties.map(function (d) {
      const meta = KLP48.DIFFICULTY_META[d];
      const on = d === selectedDifficulty;
      return (
        '<button class="diff-tab' + (on ? " selected" : "") + '" role="tab" aria-selected="' + (on ? "true" : "false") + '"' +
          ' data-diff="' + d + '" style="--diff-color:' + meta.color + '">' +
          meta.label +
        "</button>"
      );
    }).join("");
    $("diffTabs").querySelectorAll(".diff-tab").forEach(function (tab) {
      tab.addEventListener("click", function () { selectDifficulty(tab.dataset.diff); });
    });

    $("detailCover").src = song.cover;
    $("detailCover").alt = song.title + " cover";
    $("detailTitle").textContent = song.title;
    $("detailSub").textContent = (song.single ? song.single + " \u00b7 " : "") + KLP48.formatDuration(song.duration);

    const e = KLP48.Save.entry(song.id, selectedDifficulty);
    $("detailBest").textContent = e ? e.score.toLocaleString() : "\u2014";
    $("detailAcc").textContent = e && e.accuracy ? e.accuracy.toFixed(1) + "%" : "\u2014";
    $("detailCombo").textContent = e && e.combo ? e.combo : "\u2014";
    $("detailPlays").textContent = e ? e.plays || 0 : 0;
    play.disabled = !chart || !chart.notes.length;
  }

  /* ---------- stage details: pre-start briefing ---------- */

  function prepUnitIndex() {
    const prof = KLP48.Save.data.profile;
    return typeof prof.activeDeck === "number" && prof.activeDeck >= 0 && prof.activeDeck < 5
      ? Math.floor(prof.activeDeck) : 0;
  }

  function prepDeckIds(index) {
    const prof = KLP48.Save.data.profile;
    const decks = Array.isArray(prof.decks) ? prof.decks : [];
    const saved = Array.isArray(decks[index]) ? decks[index] : [];
    return saved.filter(function (id) {
      return KLP48.Cards.get(id) && KLP48.Cards.owned(id) > 0;
    }).slice(0, 5);
  }

  function setPrepUnit(index) {
    const next = ((index % 5) + 5) % 5;
    const prof = KLP48.Save.data.profile;
    if (!Array.isArray(prof.decks)) prof.decks = [[], [], [], [], []];
    prof.activeDeck = next;
    unitIndex = next;
    KLP48.Save.save();
    renderStagePrep();
  }

  function setPrepDifficulty(diff) {
    const song = currentSong();
    if (!song || !song.difficulties.includes(diff)) return;
    selectedDifficulty = diff;
    renderStagePrep();
  }

  function renderStagePrep() {
    const song = currentSong();
    if (!song) return;
    if (!song.difficulties.includes(selectedDifficulty)) selectedDifficulty = song.difficulties[0];
    const chart = KLP48.getChart(song.id, selectedDifficulty);
    const diffMeta = KLP48.DIFFICULTY_META[selectedDifficulty];

    $("prepCover").src = song.cover;
    $("prepCover").alt = song.title + " cover";
    $("prepSingle").textContent = "KLP48 " + (song.single || "SINGLE") + " \u00b7 " + KLP48.formatDuration(song.duration);
    $("prepSongTitle").textContent = song.title;
    $("prepBestName").textContent = playerName();

    const entry = KLP48.Save.entry(song.id, selectedDifficulty);
    if (entry && entry.score) {
      $("prepBestScore").textContent = entry.score.toLocaleString();
      $("prepBestAcc").textContent = entry.accuracy ? entry.accuracy.toFixed(1) + "%" : "\u2014";
    } else {
      $("prepBestScore").textContent = "NO ENTRY";
      $("prepBestAcc").textContent = "NO ENTRY";
    }

    $("prepDiffBtn").textContent = diffMeta.label;
    $("prepDiffBtn").style.setProperty("--diff-color", diffMeta.color);
    $("prepDiffBtn").disabled = song.difficulties.length < 2;
    $("prepDiffDots").innerHTML = song.difficulties.map(function (d) {
      const on = d === selectedDifficulty;
      const meta = KLP48.DIFFICULTY_META[d];
      return '<button class="prep-dot' + (on ? " is-on" : "") + '" type="button" data-diff="' + d + '"' +
        ' style="--diff-color:' + meta.color + '" aria-label="' + meta.label + ' difficulty"' +
        ' aria-pressed="' + (on ? "true" : "false") + '"></button>';
    }).join("");

    const active = prepUnitIndex();
    $("prepUnitLabel").textContent = "UNIT " + (active + 1) + " \u00b7 EQUIPPED";
    $("prepUnitPips").innerHTML = [0, 1, 2, 3, 4].map(function (i) {
      const on = i === active;
      return '<button class="unit-pip' + (on ? " is-on" : "") + '" type="button" role="tab" data-unit="' + i + '"' +
        ' aria-label="Unit ' + (i + 1) + '" aria-selected="' + (on ? "true" : "false") + '"></button>';
    }).join("");

    const ids = prepDeckIds(active);
    let slots = "";
    for (let i = 0; i < 5; i++) {
      const card = ids[i] ? KLP48.Cards.get(ids[i]) : null;
      if (card) {
        const gen2 = card.gen === "2nd Generation";
        slots +=
          '<button class="unit-slot is-filled rarity-' + card.rarity + genClassOf(card) + '" type="button" data-slot="' + i + '" aria-label="Change card in slot ' + (i + 1) + ': ' + escapeHtml(card.name) + '">' +
            '<span class="unit-slot-art" style="background-image:url(' + card.art + ')"></span>' +
            '<span class="unit-slot-badge">' + card.rarity + '</span>' +
            (gen2 ? (KLP48.Cards.isHigh(card.rarity) ? '<span class="unit-slot-bow" aria-hidden="true">' + BOW_SVG + "</span>" : "")
              : '<span class="unit-slot-bow" aria-hidden="true">' + MINT_BOW_SVG + "</span>") +
            '<span class="unit-slot-foot"><b>' + escapeHtml(card.name.toUpperCase()) + '</b><em>' + card.appeal.toLocaleString() + '</em></span>' +
          '</button>';
      } else {
        slots +=
          '<button class="unit-slot is-empty" type="button" data-slot="' + i + '" aria-label="Slot ' + (i + 1) + ': empty, change cards">' +
            '<span class="unit-slot-plus" aria-hidden="true">+</span>' +
            '<span class="unit-slot-hint">EMPTY SLOT</span>' +
          '</button>';
      }
    }
    $("prepUnitSlots").innerHTML = slots;
    $("prepUnitCount").textContent = ids.length;
    $("prepAppeal").textContent = KLP48.Cards.deckTotalAppeal(ids).toLocaleString();
    $("prepBonus").textContent = "+" + KLP48.Cards.deckBonusPercent(ids) + "%";

    $("prepStartBtn").disabled = !chart || !chart.notes.length;
  }

  function openStagePrep() {
    const song = currentSong();
    if (!song) return;
    const chart = KLP48.getChart(song.id, selectedDifficulty);
    if (!chart || !chart.notes.length) return;
    showScreen("prep");
  }

  function startLive() {
    const song = currentSong();
    if (!song) return;
    const chart = KLP48.getChart(song.id, selectedDifficulty);
    if (!chart || !chart.notes.length) return;
    stopPreview();
    showScreen("game");
    KLP48.Game.start(song, selectedDifficulty);
  }

  function moveSelection(step) {
    if (!listSongs.length) return;
    const i = listSongs.findIndex(function (s) { return s.id === selectedSongId; });
    const next = Math.max(0, Math.min(listSongs.length - 1, (i < 0 ? 0 : i) + step));
    selectSong(listSongs[next].id, true);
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
      '<span class="card-rarity">' + card.rarity + "</span>" +
      '<span class="card-stars" style="color:' + (locked ? "#ffffff8c" : rarity.color) + '">' + stars + "</span>" +
      '<span class="card-mono" style="background:' +
        (locked ? "linear-gradient(140deg,#4b3a68,#241536)" : "linear-gradient(140deg," + card.colors[0] + "," + card.colors[1] + ")") +
      '">' + (locked ? "?" : card.name.slice(0, 1)) + "</span>" +
      '<span class="card-name">' + (locked ? "???" : escapeHtml(card.name)) + "</span>" +
      (locked
        ? '<span class="card-lock">' + LOCK_SVG + "</span>"
        : count > 1 ? '<span class="card-count">x' + count + "</span>" : "")
    );
  }

  function genClassOf(card) {
    return card.gen === "2nd Generation" ? " is-gen2" : " is-gen1";
  }

  // Ribbon bow sits in the top-right corner on these cards, so the NEW tab
  // tucks in just left of it instead.
  function hasCornerBow(card) {
    if (card.gen === "2nd Generation") return card.rarity === "SR" || card.rarity === "SSR";
    return card.rarity === "R" || card.rarity === "SR" || card.rarity === "SSR";
  }

  // C wears the plain plate, B the striped one, A the checked one; R and
  // above stay classic.
  function plateClassOf(card) {
    if (card.rarity === "C") return " is-plain";
    if (card.rarity === "B") return " is-plain is-lined";
    if (card.rarity === "A") return " is-plain is-check";
    return "";
  }

  // C, B and A cards use the paper plate; R, SR and SSR keep the classic
  // framed card with the oversized letter mark and the tinted name plate.
  // Rounded-rect subpath used to build the concentric frame band.
  function rrPath(x, y, w, h, r) {
    return "M" + (x + r) + " " + y +
      "H" + (x + w - r) + "A" + r + " " + r + " 0 0 1 " + (x + w) + " " + (y + r) +
      "V" + (y + h - r) + "A" + r + " " + r + " 0 0 1 " + (x + w - r) + " " + (y + h) +
      "H" + (x + r) + "A" + r + " " + r + " 0 0 1 " + x + " " + (y + h - r) +
      "V" + (y + r) + "A" + r + " " + r + " 0 0 1 " + (x + r) + " " + y + "Z";
  }

  // Graduated (1st gen) Tier R frame, authored as ONE responsive SVG overlay
  // (viewBox 0 0 300 400) on top of a clipped photo layer. Locking every stroke,
  // corner radius and badge position to the viewBox keeps the proportions exact
  // at any card size, instead of guessing them from nested HTML boxes.
  function gen1FrameCardHtml(card, locked) {
    const isSR = card.rarity === "SR";
    const isA = card.rarity === "A";
    const isB = card.rarity === "B";
    const isC = card.rarity === "C";
    // A, B and C share the clean "plain" frame: dashed inner window, no ribbon bow.
    const isPlain = isA || isB || isC;
    const badgeText = isSR ? "SR" : isA ? "A" : isB ? "B" : isC ? "C" : "R";
    const badgeSize = isSR ? 46 : 50;
    const badgeX = isSR ? 13 : 16;
    const badgeY = isSR ? 52 : 54;
    const badgeDark = isSR ? "#b8863b" : "#3db57d";
    const badgeFill = isSR ? "#e7c98f" : "#8fe3b2";
    const pillFill = isSR ? "#c9a24f" : "#3db57d";
    const innerStroke = isSR ? "#d9b46a" : "#c9a6e8";
    const dashed = isPlain ? '<rect x="34" y="42" width="232" height="316" rx="7" fill="none" stroke="#bfe6d2" stroke-width="2" stroke-dasharray="7 6" opacity="0.9"/>' : "";
    const bow = isPlain ? "" : '<g transform="translate(209 15) scale(0.55)">' + bowInner(MINT_BOW) + '</g>';
    const rawName = locked ? "???" : card.name.toUpperCase();
    const name = escapeHtml(rawName);
    // Size the name pill to its text (right-anchored in the corner) so longer
    // names like "ANN DREA" never overflow the box.
    let nameW = 0;
    for (let i = 0; i < rawName.length; i++) nameW += rawName.charAt(i) === " " ? 5 : 9.8;
    const pillW = Math.max(50, Math.round(nameW + 18));
    const pillX = 278 - pillW;
    const gid = "ccg-" + card.id;
    const band = rrPath(0, 0, 300, 400, 10) + " " + rrPath(18, 18, 264, 364, 9);
    const sparkle = "M0-12C1.5-4 4-1.5 12 0C4 1.5 1.5 4 0 12C-1.5 4-4 1.5-12 0C-4-1.5-1.5-4 0-12Z";
    const drop = "M0-11C4-3 9 2 9 7.5A9 9 0 1 1-9 7.5C-9 2-4-3 0-11Z";
    // Corner decoration differs per tier:
    //  - A: emerald sparkle CLUSTER (large + small + teardrop), per the A reference.
    //  - R & SR: sage sparkle CLUSTER (same shape as A, sage color), per the R/SR reference.
    //  - B: a single sage sparkle, per the B reference.
    //  - C: none (most minimal tier).
    const cluster = function (fill) {
      return '<g transform="translate(39 361)" fill="' + fill + '" stroke="#ffffff" stroke-width="4.2" stroke-linejoin="round" paint-order="stroke fill">' +
        '<path d="' + sparkle + '" transform="scale(1.05)"/>' +
        '<path d="' + sparkle + '" transform="translate(16 -11) scale(0.44)"/>' +
        '<path d="' + drop + '" transform="translate(16 11) scale(0.55)"/>' +
      '</g>';
    };
    const sparkles = isC ? "" : isA ? cluster("#3ba76f") : isB ?
      '<g transform="translate(38 364)" fill="#6db591" stroke="#ffffff" stroke-width="4.5" stroke-linejoin="round" paint-order="stroke fill">' +
        '<path d="' + sparkle + '" transform="scale(0.79)"/>' +
      '</g>' : cluster("#6db591");
    // On unlocked plain cards the dashed window sits on a back layer under the
    // cutout portrait, so it never draws across hair or clothes.
    const dashesBehind = isPlain && !locked;
    const backWindow = dashesBehind ?
      '<svg class="cc-frame cc-back" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">' +
        '<rect x="18" y="18" width="264" height="364" rx="9" fill="#f1f8f2"/>' +
        dashed +
      '</svg>' : "";
    const photo = locked ? "" :
      '<span class="cc-photo" style="background-image:url(' + card.art + ')' + (dashesBehind ? ';background-color:transparent' : '') + '"></span>';
    const windowFill = locked ?
      '<rect x="18" y="18" width="264" height="364" rx="9" fill="url(#' + gid + ')"/>' : "";
    const lockIcon = locked ?
      '<g transform="translate(150 205)" stroke="#7fb89a" stroke-width="7" stroke-linejoin="round" opacity=".9">' +
        '<rect x="-34" y="-4" width="68" height="52" rx="10" fill="#eaf6ef"/>' +
        '<path d="M-20 -4V-18a20 20 0 0 1 40 0V-4" fill="none"/></g>' : "";
    return backWindow + photo +
      '<svg class="cc-frame" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">' +
        '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" stop-color="#fdfaf2"/><stop offset="0.5" stop-color="#eef7ef"/>' +
          '<stop offset="1" stop-color="#d9f2e4"/></linearGradient></defs>' +
        windowFill +
        '<path d="' + band + '" fill="#9ee8c4" fill-rule="evenodd"/>' +
        '<rect x="13" y="13" width="274" height="374" rx="12" fill="none" stroke="#ffffff" stroke-width="4.5"/>' +
        '<rect x="18" y="18" width="264" height="364" rx="9" fill="none" stroke="' + innerStroke + '" stroke-width="2.5"/>' +
        (dashesBehind ? "" : dashed) +
        lockIcon +
        '<g transform="translate(' + badgeX + ' ' + badgeY + ') skewX(-10)" font-family="\'Arial Black\',\'Arial Rounded MT Bold\',sans-serif" font-weight="900" font-size="' + badgeSize + '">' +
          '<text stroke="' + badgeDark + '" stroke-width="6" fill="' + badgeDark + '" paint-order="stroke">' + badgeText + '</text>' +
          '<text stroke="#ffffff" stroke-width="3.2" fill="#ffffff" paint-order="stroke">' + badgeText + '</text>' +
          '<text fill="' + badgeFill + '">' + badgeText + '</text>' +
        '</g>' +
        bow +
        sparkles +
        '<g>' +
          '<rect x="' + pillX + '" y="359" width="' + pillW + '" height="23" rx="5" fill="' + pillFill + '" stroke="#ffffff" stroke-width="2.2"/>' +
          '<text x="' + (pillX + pillW / 2) + '" y="375" text-anchor="middle" font-family="var(--body),system-ui,sans-serif" font-weight="700" font-size="14" letter-spacing="0.4" fill="#ffffff">' + name + '</text>' +
        '</g>' +
      '</svg>';
  }

  // Gen-1 SSR: same SVG-overlay band as R/SR, but with a holographic "SSR" badge,
  // a rainbow inner border, white corner diamonds, scattered panel sparkles and a
  // cream/gold name pill with a green sparkle prefix and dark-green name.
  function gen1SSRCardHtml(card, locked) {
    const rawName = locked ? "???" : card.name.toUpperCase();
    const name = escapeHtml(rawName);
    let nameW = 0;
    for (let i = 0; i < rawName.length; i++) nameW += rawName.charAt(i) === " " ? 5 : 9.8;
    const pillW = Math.max(72, Math.round(nameW + 40));
    const pillX = 278 - pillW;
    const gid = "ccg-" + card.id;
    const hg = "holo-" + card.id;
    const rg = "rain-" + card.id;
    const pg = "pill-" + card.id;
    const band = rrPath(0, 0, 300, 400, 10) + " " + rrPath(18, 18, 264, 364, 9);
    const sparkle = "M0-12C1.5-4 4-1.5 12 0C4 1.5 1.5 4 0 12C-1.5 4-4 1.5-12 0C-4-1.5-1.5-4 0-12Z";
    const diamond = "M0-9C1.2-3 3-1.2 9 0C3 1.2 1.2 3 0 9C-1.2 3-3 1.2-9 0C-3-1.2-1.2-3 0-9Z";
    const drop = "M0-11C4-3 9 2 9 7.5A9 9 0 1 1-9 7.5C-9 2-4-3 0-11Z";
    const photo = locked ? "" :
      '<span class="cc-photo" style="background-image:url(' + card.art + ')"></span>';
    const windowFill = locked ?
      '<rect x="18" y="18" width="264" height="364" rx="9" fill="url(#' + gid + ')"/>' : "";
    const lockIcon = locked ?
      '<g transform="translate(150 205)" stroke="#7fb89a" stroke-width="7" stroke-linejoin="round" opacity=".9">' +
        '<rect x="-34" y="-4" width="68" height="52" rx="10" fill="#eaf6ef"/>' +
        '<path d="M-20 -4V-18a20 20 0 0 1 40 0V-4" fill="none"/></g>' : "";
    const sc = function (x, y, s, o) { return '<path d="' + sparkle + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#ffffff" opacity="' + o + '"/>'; };
    const cd = function (x, y) { return '<path d="' + diamond + '" transform="translate(' + x + ' ' + y + ')" fill="#ffffff" stroke="#bfe6d2" stroke-width="1.2" paint-order="stroke fill"/>'; };
    const scattered =
      sc(150, 110, 1.0, .8) + sc(210, 150, 0.7, .7) + sc(70, 150, 0.8, .75) +
      sc(250, 210, 0.9, .7) + sc(55, 230, 0.7, .65) + sc(200, 270, 0.8, .7) +
      sc(110, 300, 0.7, .65) + sc(245, 320, 0.9, .75);
    const corners = cd(14, 16) + cd(286, 16) + cd(14, 384) + cd(286, 384);
    return photo +
      '<svg class="cc-frame" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="#fdfaf2"/><stop offset="0.5" stop-color="#eef7ef"/>' +
            '<stop offset="1" stop-color="#d9f2e4"/></linearGradient>' +
          '<linearGradient id="' + hg + '" x1="0" y1="0" x2="1" y2="0.35">' +
            '<stop offset="0" stop-color="#ffb0cf"/><stop offset="0.26" stop-color="#ffe2a0"/>' +
            '<stop offset="0.46" stop-color="#bff2c2"/><stop offset="0.66" stop-color="#a5d6ff"/>' +
            '<stop offset="0.86" stop-color="#d6b8ff"/><stop offset="1" stop-color="#ffb0cf"/></linearGradient>' +
          '<linearGradient id="' + rg + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#f6c9de"/><stop offset="0.24" stop-color="#f0d49a"/>' +
            '<stop offset="0.48" stop-color="#b9e6cf"/><stop offset="0.72" stop-color="#a5d6ff"/>' +
            '<stop offset="1" stop-color="#d6b8ff"/></linearGradient>' +
          '<linearGradient id="' + pg + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="#fdf2dc"/><stop offset="1" stop-color="#fbe1c6"/></linearGradient>' +
        '</defs>' +
        windowFill +
        '<path d="' + band + '" fill="#9ee8c4" fill-rule="evenodd"/>' +
        corners +
        '<rect x="13" y="13" width="274" height="374" rx="12" fill="none" stroke="#ffffff" stroke-width="4.5"/>' +
        '<rect x="18" y="18" width="264" height="364" rx="9" fill="none" stroke="url(#' + rg + ')" stroke-width="2.6"/>' +
        lockIcon +
        scattered +
        '<g transform="translate(12 50) skewX(-9)" font-family="\'Arial Black\',\'Arial Rounded MT Bold\',sans-serif" font-weight="900" font-size="36">' +
          '<text stroke="#d8b98a" stroke-width="6" fill="#d8b98a" paint-order="stroke">SSR</text>' +
          '<text stroke="#ffffff" stroke-width="3" fill="#ffffff" paint-order="stroke">SSR</text>' +
          '<text fill="url(#' + hg + ')">SSR</text>' +
        '</g>' +
        '<g transform="translate(206 14) scale(0.62)">' + bowInner(MINT_BOW) + '</g>' +
        '<g transform="translate(48 348)" fill="#7fdca7" stroke="#ffffff" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke fill">' +
          '<path d="' + sparkle + '" transform="scale(1.7)"/>' +
          '<path d="' + sparkle + '" transform="translate(20 -16) scale(0.8)"/>' +
          '<path d="' + drop + '" transform="translate(28 18) scale(0.9)" fill="#5bbd86"/>' +
        '</g>' +
        '<g>' +
          '<rect x="' + pillX + '" y="358" width="' + pillW + '" height="24" rx="6" fill="url(#' + pg + ')" stroke="#e2bd7c" stroke-width="1.8"/>' +
          '<text x="' + (pillX + 15) + '" y="375" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" fill="#3f9e78">&#10022;</text>' +
          '<text x="' + (pillX + 24) + '" y="375" text-anchor="start" font-family="var(--body),system-ui,sans-serif" font-weight="900" font-size="14" letter-spacing="0.3" fill="#1f5e42">' + name + '</text>' +
        '</g>' +
      '</svg>';
  }

  function colCardHtml(card, locked, opts) {
    opts = opts || {};
    const rarity = KLP48.Cards.RARITIES[card.rarity];
    const stars = "\u2605".repeat(rarity.stars);
    const gen2 = card.gen === "2nd Generation";
    const newTag = opts.isNew
      ? '<span class="col-card-new' + (hasCornerBow(card) ? " is-left-of-bow" : "") + '">NEW</span>'
      : "";
    if (!gen2 && (card.rarity === "R" || card.rarity === "SR" || card.rarity === "A" || card.rarity === "B" || card.rarity === "C")) return gen1FrameCardHtml(card, locked) + newTag;
    if (!gen2 && card.rarity === "SSR") return gen1SSRCardHtml(card, locked) + newTag;
    const dressed = gen2 && KLP48.Cards.isHigh(card.rarity);
    const bowMarkup = gen2 ? (dressed ? BOW_SVG : "") : MINT_BOW_SVG;
    const plain = card.rarity === "C";
    const lined = card.rarity === "B";
    const checked = card.rarity === "A";
    const plate = plain || lined || checked;
    const emblemR = card.rarity === "R";
    const emblemSR = card.rarity === "SR";
    const emblemSSR = card.rarity === "SSR";
    const caption = plain
      ? '<span class="col-card-caption">KLP48 &middot; KERANA KU SUKA</span>'
      : '<span class="col-card-caption">' +
        (checked
          ? '<svg class="col-card-env" aria-hidden="true"><use href="#i-mail"/></svg>'
          : '<svg class="col-card-heart" aria-hidden="true"><use href="#i-heart"/></svg>') +
        "<em>" + escapeHtml(card.category || "KERANA KU SUKA") + "</em></span>";
    const badgeHtml = '<span class="col-card-badge" data-letter="' + card.rarity + '">' + card.rarity + "</span>";
    return (
      '<span class="col-card-top">' +
        (locked ? "" : '<span class="col-card-art" style="background-image:url(' + card.art + ')"></span>') +
        (plate || gen2 || locked ? "" : badgeHtml) +
        (opts.gen && !plate ? '<span class="col-card-gen">' + shortGen(card.gen) + "</span>" : "") +
        (locked ? '<span class="col-card-lock">' + LOCK_SVG + "</span>" : "") +
      "</span>" +
      (plate || gen2 ? badgeHtml : "") +
      (gen2
        ? (dressed ? '<span class="col-card-sparkles" aria-hidden="true">' + SPARKLES_SVG + "</span>" : "")
        : (KLP48.Cards.isHigh(card.rarity) ? '<span class="col-card-sparkles" aria-hidden="true">' + SPARKLES_SVG + "</span>" : "") +
          '<span class="col-card-sparkles" aria-hidden="true">' + SPARKLES_GEN1_SVG + "</span>") +
      ((gen2 || lined || checked || emblemR || emblemSR || emblemSSR) ? '<span class="col-card-mail" aria-hidden="true">' + MAIL_SVG + "</span>" : "") +
      (bowMarkup ? '<span class="col-card-bow" aria-hidden="true">' + bowMarkup + "</span>" : "") +
      (opts.noFoot ? "" :
        '<span class="col-card-foot">' +
        (plate ? caption : "") +
        '<b class="col-card-name">' + (locked ? "???" : escapeHtml(card.name.toUpperCase())) + "</b>" +
        '<span class="col-card-stars">' + stars + "</span>" +
      "</span>")
    ) + newTag;
  }

  // Stage bonus shown in the selected-card panel, computed from the real
  // equipped-stage rule: the oshi's SSR card sets the score bonus.
  function stageBonusFor(card) {
    const ssr = KLP48.Cards.POOL.find(function (c) {
      return c.name === card.name && c.rarity === "SSR";
    }) || card;
    return Math.round(ssr.appeal / 10 - 9);
  }

  function updateCardsSelected(card, viewKey) {
    const view = cardViews[viewKey];
    const ids = CARD_VIEW_IDS[viewKey];
    const plate = $(ids.preview);
    const viewBtn = $(ids.viewBtn);
    const studioBtn = ids.studioBtn ? $(ids.studioBtn) : null;
    if (!card) {
      plate.className = "col-card cards-preview is-plain locked";
      plate.innerHTML =
        '<span class="col-card-top"><span class="col-card-lock">' + LOCK_SVG + "</span></span>" +
        '<span class="col-card-badge">&mdash;</span>' +
        '<span class="col-card-foot"><span class="col-card-caption">KLP48 &middot; KERANA KU SUKA</span><b class="col-card-name">NO CARDS</b><span class="col-card-stars"></span></span>';
      $(ids.name).textContent = "NO CARDS";
      $(ids.meta).textContent = "THIS VIEW IS EMPTY";
      $(ids.meta).style.color = "";
      $(ids.category).textContent = "\u2014";
      $(ids.appeal).textContent = "\u2014";
      $(ids.stars).textContent = "\u2014";
      $(ids.power).textContent = "\u2014";
      $(ids.copies).textContent = "0";
      $(ids.bonusHead).textContent = "STAGE BONUS";
      $(ids.bonusText).textContent = "Pick a card to see its stage details.";
      viewBtn.disabled = true;
      if (studioBtn) studioBtn.disabled = true;
      return;
    }
    const count = KLP48.Cards.owned(card.id);
    // GALLERY shows every card's real art, name and details even before it is
    // earned. MY CARDS is the owned-only shelf.
    const locked = !view.gallery && count === 0;
    const rarity = KLP48.Cards.RARITIES[card.rarity];
    plate.className = "col-card cards-preview rarity-" + card.rarity + genClassOf(card) + (plateClassOf(card)) + (locked ? " locked" : "");
    plate.innerHTML = colCardHtml(card, locked, { gen: true });
    $(ids.name).textContent = locked ? "???" : card.name.toUpperCase();
    $(ids.meta).textContent = rarity.label + " \u00b7 " + shortGen(card.gen);
    $(ids.meta).style.color = rarity.color;
    $(ids.category).textContent = card.category ? card.category.toUpperCase() : "\u2014";
    $(ids.appeal).textContent = locked ? "\u2014" : card.appeal.toLocaleString();
    $(ids.stars).textContent = "\u2605".repeat(rarity.stars);
    $(ids.power).textContent = count > 0 ? starGlyphs(KLP48.Cards.starsOf(card.id)) : "\u2014";
    $(ids.copies).textContent = count;
    if (locked) {
      $(ids.bonusHead).textContent = "STAGE BONUS \u00b7 LOCKED";
      $(ids.bonusText).textContent = "Collect this card from packs to unlock its stage bonus details.";
    } else {
      $(ids.bonusHead).textContent = "STAGE BONUS \u00b7 " + card.name.toUpperCase();
      $(ids.bonusText).textContent =
        "When " + card.name + " is your oshi, her SSR stage card boosts rhythm score by +" + stageBonusFor(card) + "%.";
    }
    viewBtn.disabled = false;
    if (studioBtn) studioBtn.disabled = locked;
  }

  function markGridSelection(viewKey) {
    const view = cardViews[viewKey];
    const grid = $(CARD_VIEW_IDS[viewKey].grid);
    grid.querySelectorAll(".col-card").forEach(function (el) {
      el.classList.toggle("selected", el.dataset.card === view.featured);
    });
  }

  // Collection sorting follows the same low-to-high tier ladder as the packs.
  const RARITY_ORDER = {};
  KLP48.Cards.RARITY_ORDER.forEach(function (r, i) { RARITY_ORDER[r] = i; });

  function ownedPool() {
    return KLP48.Cards.POOL.filter(function (c) { return KLP48.Cards.owned(c.id) > 0; })
      .slice()
      .sort(function (a, b) { return RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity] || b.appeal - a.appeal; });
  }

  function loadUnitDrafts() {
    const prof = KLP48.Save.data.profile;
    const decks = Array.isArray(prof.decks) ? prof.decks : [];
    unitDrafts = [];
    for (let i = 0; i < 5; i++) {
      const saved = Array.isArray(decks[i]) ? decks[i] : [];
      unitDrafts.push(saved.filter(function (id) {
        return KLP48.Cards.get(id) && KLP48.Cards.owned(id) > 0;
      }).slice(0, 5));
    }
    const active = prof.activeDeck;
    unitIndex = typeof active === "number" && active >= 0 && active < 5 ? Math.floor(active) : 0;
  }

  function activeDeckCategory() {
    const song = KLP48.SONGS.find(function (s) { return s.featured; }) || KLP48.SONGS[0];
    const title = song && song.title;
    if (!title) return null;
    return KLP48.Cards.POOL.some(function (c) { return c.category === title; }) ? title : null;
  }

  function bestOwnedCardForMember(name, category) {
    const list = KLP48.Cards.POOL.filter(function (c) {
      return c.name === name && KLP48.Cards.owned(c.id) > 0 &&
        (!category || c.category === category);
    }).sort(function (a, b) {
      return RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity] || b.appeal - a.appeal || a.id.localeCompare(b.id);
    });
    return list[0] || null;
  }

  function renderCardsRoster() {
    const category = activeDeckCategory();
    const rows = [];
    KLP48.MEMBERS.forEach(function (name) {
      const card = bestOwnedCardForMember(name, category);
      if (card) rows.push({ name: name, card: card });
    });
    if (cardsRosterSort === "high") {
      rows.sort(function (a, b) {
        const ra = a.card ? RARITY_ORDER[a.card.rarity] + 1 : 0;
        const rb = b.card ? RARITY_ORDER[b.card.rarity] + 1 : 0;
        return rb - ra || (b.card ? b.card.appeal : 0) - (a.card ? a.card.appeal : 0) || a.name.localeCompare(b.name);
      });
    } else {
      rows.sort(function (a, b) { return a.name.localeCompare(b.name); });
    }
    if (!rows.length) {
      $("cardsRoster").innerHTML = '<span class="deck-roster-empty">NO ' +
        escapeHtml((category || "THEMED").toUpperCase()) + ' CARDS OWNED YET</span>';
    } else {
      $("cardsRoster").innerHTML = rows.map(function (row) {
        const card = row.card;
        return '<button class="deck-member rarity-' + card.rarity + genClassOf(card) + '" type="button" data-member="' + escapeHtml(row.name) + '" data-card="' + card.id + '" aria-label="' + escapeHtml(row.name) + ' ' + card.rarity + ': view card">' +
          '<span class="deck-member-card is-framed">' +
            '<span class="col-card rarity-' + card.rarity + genClassOf(card) + plateClassOf(card) + '">' + colCardHtml(card, false, { noFoot: true }) + '</span>' +
          '</span>' +
          '<b>' + escapeHtml(row.name) + '</b>' +
        '</button>';
      }).join("");
    }
    $("cardsSortBtn").textContent = cardsRosterSort === "high" ? "SORT: HIGH" : "SORT: NAME";
  }

  function renderUnitDeck() {
    if (!unitDrafts) loadUnitDrafts();
    const song = KLP48.SONGS.find(function (s) { return s.featured; }) || KLP48.SONGS[0];
    const single = song && song.single ? song.single : "";
    $("cardsUnitEyebrow").textContent = "GROUP " + (unitIndex + 1) + " / 5" + (single ? " \u00b7 " + single + " UNIT" : "");
    $("cardsUnitTitle").textContent = song && song.title ? song.title.toUpperCase() : "KERANA KU SUKA";
    const ids = unitDrafts[unitIndex] || [];
    let html = "";
    for (let i = 0; i < 5; i++) {
      const card = ids[i] ? KLP48.Cards.get(ids[i]) : null;
      if (card) {
        html +=
          '<button class="deck-slot is-filled" type="button" data-slot="' + i + '" aria-label="Change card in slot ' + (i + 1) + ": " + escapeHtml(card.name) + '">' +
            '<span class="deck-tape" aria-hidden="true"></span>' +
            '<span class="col-card rarity-' + card.rarity + genClassOf(card) + plateClassOf(card) + '">' + colCardHtml(card, false) + '</span>' +
          '</button>';
      } else {
        html +=
          '<button class="deck-slot is-empty" type="button" data-slot="' + i + '" aria-label="Slot ' + (i + 1) + ': empty, tap to equip">' +
            '<span class="deck-slot-plus" aria-hidden="true">+</span>' +
            '<span class="deck-slot-hint">TAP TO EQUIP</span>' +
          '</button>';
      }
    }
    $("cardsDeckCards").innerHTML = html;
    const valid = ids.filter(Boolean);
    $("cardsCount").textContent = "(" + valid.length + "/5)";
    $("cardsAppeal").textContent = KLP48.Cards.deckTotalAppeal(valid).toLocaleString();
    $("cardsBonus").textContent = "+" + KLP48.Cards.deckBonusPercent(valid) + "%";
    renderCardsRoster();
  }

  function setUnitIndex(index) {
    unitIndex = ((index % 5) + 5) % 5;
    renderUnitDeck();
  }

  function openUnitPick(slot) {
    if (!unitDrafts) loadUnitDrafts();
    unitPickSlot = slot;
    $("unitPickTitle").textContent = "SLOT " + (slot + 1);
    const current = (unitDrafts[unitIndex] || [])[slot] || null;
    const owned = ownedPool();
    $("unitPickGrid").innerHTML = owned.length ? owned.map(function (c) {
      return '<button class="col-card rarity-' + c.rarity + genClassOf(c) + (plateClassOf(c)) + (c.id === current ? " is-equipped" : "") + '" type="button" data-pick="' + c.id + '">' +
        colCardHtml(c, false) +
      "</button>";
    }).join("") : '<p class="unit-pick-empty">NO OWNED CARDS YET \u00b7 CLAIM A DAILY PACK OR OPEN A SHOP PACK FIRST.</p>';
    $("unitPickRemove").disabled = !current;
    $("unitPickModal").classList.add("show");
  }

  function closeUnitPick() {
    $("unitPickModal").classList.remove("show");
  }

  function equipUnitCard(cardId) {
    if (unitPickSlot < 0) return;
    if (!KLP48.Cards.get(cardId) || KLP48.Cards.owned(cardId) === 0) return;
    const ids = [];
    for (let i = 0; i < 5; i++) ids.push((unitDrafts[unitIndex] || [])[i] || null);
    for (let i = 0; i < 5; i++) if (ids[i] === cardId) ids[i] = null;
    ids[unitPickSlot] = cardId;
    unitDrafts[unitIndex] = ids;
    closeUnitPick();
    renderUnitDeck();
  }

  function removeUnitPick() {
    if (unitPickSlot < 0) return;
    const ids = [];
    for (let i = 0; i < 5; i++) ids.push((unitDrafts[unitIndex] || [])[i] || null);
    ids[unitPickSlot] = null;
    unitDrafts[unitIndex] = ids;
    closeUnitPick();
    renderUnitDeck();
  }

  function autoEquipUnit() {
    if (!unitDrafts) loadUnitDrafts();
    unitDrafts[unitIndex] = ownedPool().slice(0, 5).map(function (c) { return c.id; });
    renderUnitDeck();
  }

  function clearUnitDeck() {
    if (!unitDrafts) loadUnitDrafts();
    unitDrafts[unitIndex] = [];
    renderUnitDeck();
  }

  function saveUnitDeck() {
    if (!unitDrafts) loadUnitDrafts();
    const prof = KLP48.Save.data.profile;
    const decks = [];
    for (let i = 0; i < 5; i++) {
      decks.push((unitDrafts[i] || []).filter(function (id) {
        return typeof id === "string" && KLP48.Cards.get(id) && KLP48.Cards.owned(id) > 0;
      }).slice(0, 5));
    }
    prof.decks = decks;
    prof.activeDeck = unitIndex;
    KLP48.Save.save();
    unitDrafts = decks.map(function (d) { return d.slice(); });
    renderUnitDeck();
    const label = $("unitSaveLabel");
    label.textContent = "SAVED & APPLIED";
    if (unitSaveTimer) clearTimeout(unitSaveTimer);
    unitSaveTimer = setTimeout(function () { label.textContent = "SAVE & APPLY"; }, 1400);
  }

  /* ---------- card studio: power up & tier upgrade ---------- */

  function starGlyphs(n) {
    return "\u2605".repeat(n) + "\u2606".repeat(Math.max(0, 5 - n));
  }

  function studioTarget() {
    const card = studioTargetId ? KLP48.Cards.get(studioTargetId) : null;
    if (card && KLP48.Cards.owned(card.id) > 0) return card;
    return ownedPool()[0] || null;
  }

  function studioNeeded(card) {
    return KLP48.Cards.starStep(card.rarity, KLP48.Cards.starsOf(card.id)).needed;
  }

  // Drops slotted copies that stopped being valid: wrong tier, locked or gone.
  function studioCleanMaterials() {
    const card = studioTarget();
    if (!card) { studioMaterials = []; return; }
    const needed = studioNeeded(card);
    const used = {};
    const out = [];
    for (const id of studioMaterials) {
      if (out.length >= needed) break;
      const m = KLP48.Cards.get(id);
      if (!m || m.rarity !== card.rarity || KLP48.Cards.lockedOf(id)) continue;
      const next = (used[id] || 0) + 1;
      if (next > KLP48.Cards.spareOf(id)) continue;
      used[id] = next;
      out.push(id);
    }
    studioMaterials = out;
  }

  // Spare copies in the target's tier that can still take a slot.
  function studioCandidates(card) {
    const slotted = {};
    for (const id of studioMaterials) slotted[id] = (slotted[id] || 0) + 1;
    return ownedPool().filter(function (c) {
      if (c.rarity !== card.rarity) return false;
      if (KLP48.Cards.lockedOf(c.id)) return false;
      return KLP48.Cards.spareOf(c.id) - (slotted[c.id] || 0) > 0;
    });
  }

  function studioMessage(text) {
    studioMsg = text || "";
    const el = $("studioMsg");
    if (el) el.textContent = studioMsg;
  }

  function openStudio(cardId) {
    const card = KLP48.Cards.get(cardId);
    if (!card || KLP48.Cards.owned(card.id) === 0) return;
    studioTargetId = card.id;
    studioMaterials = [];
    studioMode = "target";
    studioMessage("");
    cardsTab = "studio";
    renderCards();
  }

  function toggleStudioMaterial(id) {
    const card = studioTarget();
    if (!card) return;
    const at = studioMaterials.indexOf(id);
    if (at >= 0) {
      studioMaterials.splice(at, 1);
      studioMessage("");
      renderStudio();
      return;
    }
    const m = KLP48.Cards.get(id);
    if (!m || m.rarity !== card.rarity) return;
    if (KLP48.Cards.lockedOf(id)) {
      studioMessage("CARD IS LOCKED \u00b7 UNLOCK IT TO USE AS MATERIAL");
      renderStudio();
      return;
    }
    const used = studioMaterials.filter(function (x) { return x === id; }).length;
    if (used >= KLP48.Cards.spareOf(id)) {
      studioMessage("NO SPARE COPIES LEFT FOR THIS CARD");
      renderStudio();
      return;
    }
    if (studioMaterials.length >= studioNeeded(card)) {
      studioMessage("ALL SLOTS ARE FULL");
      renderStudio();
      return;
    }
    studioMaterials.push(id);
    studioMessage("");
    renderStudio();
  }

  // Fills the slots with the cheapest unlocked spares in the target's tier,
  // keeping the target's own duplicates for last.
  function recommendStudioMaterials() {
    const card = studioTarget();
    if (!card) return;
    const needed = studioNeeded(card);
    if (!needed) return;
    studioMaterials = [];
    const tierOwned = ownedPool().filter(function (c) {
      return c.rarity === card.rarity && !KLP48.Cards.lockedOf(c.id);
    });
    tierOwned.sort(function (a, b) {
      const at = a.id === card.id ? 1 : 0;
      const bt = b.id === card.id ? 1 : 0;
      return at - bt || a.appeal - b.appeal || a.name.localeCompare(b.name);
    });
    for (const c of tierOwned) {
      let spare = KLP48.Cards.spareOf(c.id);
      while (spare > 0 && studioMaterials.length < needed) {
        studioMaterials.push(c.id);
        spare--;
      }
    }
    studioMessage(studioMaterials.length < needed ? "NOT ENOUGH SPARE COPIES IN THIS TIER" : "");
    renderStudio();
  }

  function tryStudioPowerUp() {
    const card = studioTarget();
    if (!card) return;
    const res = KLP48.Cards.powerUp(card.id, studioMaterials.slice());
    if (!res.ok) {
      studioMessage({
        points: "NOT ENOUGH POINTS",
        materials: "SLOT THE MATERIAL CARDS FIRST",
        locked: "MATERIAL CARD IS LOCKED",
        max: "ALREADY AT \u26055"
      }[res.error] || "POWER UP FAILED");
      renderStudio();
      return;
    }
    studioMaterials = [];
    studioMessage("POWER UP COMPLETE \u00b7 \u2605" + res.stars);
    refreshHeader();
    renderStudio();
  }

  function tryStudioEvolve() {
    const card = studioTarget();
    if (!card) return;
    const res = KLP48.Cards.evolveTier(card.id);
    if (!res.ok) {
      studioMessage({
        stars: "REACH \u26055 TO TIER UP",
        points: "NOT ENOUGH POINTS",
        "max-tier": "THIS CARD IS ALREADY AT ITS HIGHEST TIER"
      }[res.error] || "TIER UP FAILED");
      renderStudio();
      return;
    }
    studioTargetId = res.card.id;
    studioMaterials = [];
    studioMode = "target";
    studioMessage("TIER UP COMPLETE \u00b7 " + res.card.rarity);
    refreshHeader();
    renderStudio();
  }

  function renderStudio() {
    const card = studioTarget();
    studioTargetId = card ? card.id : null;
    studioCleanMaterials();

    const has = !!card;
    $("studioBody").hidden = !has;
    $("studioTray").hidden = !has;
    $("studioEmpty").hidden = has;
    if (!has) return;

    const rarity = KLP48.Cards.RARITIES[card.rarity];
    const stars = KLP48.Cards.starsOf(card.id);
    const step = KLP48.Cards.starStep(card.rarity, stars);
    const needed = step.needed;
    const slotted = studioMaterials.length;
    const ready = needed > 0 && slotted >= needed;
    const points = KLP48.Save.points();
    const tier = KLP48.Cards.tierUpInfo(card);
    const locked = KLP48.Cards.lockedOf(card.id);

    $("studioEyebrow").textContent = "KLP48 \u00b7 " + (card.category || "CARD").toUpperCase() + " CARD STUDIO";
    $("studioPreview").className = "col-card cards-preview studio-preview rarity-" + card.rarity + genClassOf(card) + plateClassOf(card);
    $("studioPreview").innerHTML = colCardHtml(card, false);
    $("studioName").textContent = card.name.toUpperCase();
    $("studioMeta").textContent = rarity.label + " \u00b7 " + shortGen(card.gen);
    $("studioMeta").style.color = rarity.color;
    $("studioAppeal").textContent = card.appeal.toLocaleString();
    $("studioCopies").textContent = KLP48.Cards.owned(card.id);
    $("studioCategory").textContent = card.category ? card.category.toUpperCase() : "\u2014";

    let pips = "";
    for (let i = 0; i < 5; i++) pips += '<i class="' + (i < stars ? "is-on" : "") + '">\u2605</i>';
    $("studioStarPips").innerHTML = pips;
    $("studioStarsLabel").textContent = "\u2605" + stars + " / \u26055";

    // Tier ladder for this member: owned tiers open as targets, the current
    // tier is lit, and the next tier waits for a five-star card.
    const nextRarity = KLP48.Cards.nextRarity(card.rarity);
    $("studioTiers").innerHTML = KLP48.Cards.RARITY_ORDER.map(function (r) {
      const tierCard = KLP48.Cards.POOL.find(function (c) { return c.name === card.name && c.rarity === r; });
      const owned = tierCard ? KLP48.Cards.owned(tierCard.id) > 0 : false;
      const cls = ["rarity-" + r];
      if (r === card.rarity) cls.push("is-current");
      if (r === nextRarity) cls.push("is-next");
      cls.push(owned ? "is-owned" : "is-locked");
      const sub = r === card.rarity
        ? "\u2605" + stars
        : (owned ? "\u2605" + KLP48.Cards.starsOf(tierCard.id) : KLP48.Cards.RARITIES[r].label);
      return '<button class="studio-tier ' + cls.join(" ") + '" type="button" data-tier-card="' + (tierCard ? tierCard.id : "") + '"' +
        (owned && r !== card.rarity ? "" : " disabled") +
        ' aria-label="' + r + " " + KLP48.Cards.RARITIES[r].label + '">' +
        "<b>" + r + "</b><small>" + sub + "</small></button>";
    }).join("");

    if (!tier.next) {
      $("studioEvolveNote").textContent = "HIGHEST TIER REACHED \u00b7 \u26055 MAX";
      $("studioEvolveBtn").textContent = "MAX TIER";
      $("studioEvolveBtn").disabled = true;
      $("studioEvolveBtn").className = "studio-evolve-btn";
    } else if (!tier.ready) {
      $("studioEvolveNote").textContent = "A \u26055 CARD IN THIS TIER EVOLVES TO " + tier.label + ".";
      $("studioEvolveBtn").textContent = "TIER UP \u2192 " + tier.label;
      $("studioEvolveBtn").disabled = true;
      $("studioEvolveBtn").className = "studio-evolve-btn";
    } else {
      $("studioEvolveNote").textContent = "\u26055 READY \u00b7 " + tier.cost + " PTS \u00b7 THE EVOLVED CARD STARTS AT \u26050.";
      $("studioEvolveBtn").textContent = "TIER UP \u2192 " + tier.label + " \u00b7 " + tier.cost + " PTS";
      $("studioEvolveBtn").disabled = points < tier.cost;
      $("studioEvolveBtn").className = "studio-evolve-btn is-ready" + (points < tier.cost ? " is-poor" : "");
    }

    $("studioLockBtn").setAttribute("aria-pressed", locked ? "true" : "false");
    $("studioLockBtn").classList.toggle("is-locked", locked);
    $("studioLockLabel").textContent = locked ? "CARD LOCKED" : "CARD UNLOCKED";

    let slotsHtml = "";
    for (let i = 0; i < 5; i++) {
      if (i < slotted) {
        const m = KLP48.Cards.get(studioMaterials[i]);
        slotsHtml += '<button class="studio-slot is-filled rarity-' + m.rarity + '" type="button" data-unslot="' + i + '" aria-label="Remove material ' + escapeHtml(m.name) + '">' +
          '<span class="studio-slot-art" style="background-image:url(' + m.art + ')"></span>' +
          "<b>" + m.rarity + "</b></button>";
      } else if (i < needed) {
        slotsHtml += '<button class="studio-slot is-empty" type="button" data-fill="' + i + '" aria-label="Add material to slot ' + (i + 1) + '"><span aria-hidden="true">+</span><small>SLOT ' + (i + 1) + "</small></button>";
      } else {
        slotsHtml += '<span class="studio-slot is-off" aria-hidden="true"><span>+</span></span>';
      }
    }
    $("studioSlots").innerHTML = slotsHtml;
    $("studioSlotCount").textContent = slotted + " / 5 SLOTTED";

    const pct = needed > 0 ? Math.min(100, Math.round(slotted / needed * 100)) : 100;
    const lit = ready || needed === 0;
    $("studioChance").textContent = needed === 0 ? "MAX" : pct + "%" + (ready ? " READY" : "");
    $("studioChance").classList.toggle("is-ready", lit);
    $("studioChanceFill").style.width = pct + "%";
    $("studioChanceFill").classList.toggle("is-ready", lit);
    $("studioChanceNote").textContent = needed === 0
      ? "CARD IS AT \u26055 \u00b7 READY FOR TIER UP."
      : (ready
        ? "READY \u00b7 " + slotted + " / " + needed + " MATERIAL CARDS SLOTTED"
        : "SLOT " + (needed - slotted) + " MORE SAME-TIER SPARE " + (needed - slotted > 1 ? "COPIES" : "COPY") + " \u00b7 NEEDS " + needed);

    $("studioFromStar").textContent = "\u2605" + stars;
    $("studioToStar").textContent = needed ? "\u2605" + (stars + 1) : "";
    $("studioUpgrade").classList.toggle("is-max", !needed);
    $("studioCost").textContent = needed ? step.cost + " PTS" : "MAX";
    $("studioRecommendBtn").disabled = !needed || studioCandidates(card).length === 0;
    $("studioTryBtn").disabled = !ready || points < step.cost;
    $("studioTryBtn").classList.toggle("is-ready", ready && points >= step.cost);
    $("studioMsg").textContent = studioMsg;

    $("studioModeTarget").classList.toggle("is-on", studioMode === "target");
    $("studioModeMaterial").classList.toggle("is-on", studioMode === "material");
    $("studioModeTarget").setAttribute("aria-pressed", studioMode === "target" ? "true" : "false");
    $("studioModeMaterial").setAttribute("aria-pressed", studioMode === "material" ? "true" : "false");

    const owned = ownedPool();
    const tierCards = owned.filter(function (c) { return c.rarity === card.rarity; });
    const list = studioMode === "material"
      ? tierCards.slice().sort(function (a, b) {
          return KLP48.Cards.spareOf(b.id) - KLP48.Cards.spareOf(a.id) || a.appeal - b.appeal || a.name.localeCompare(b.name);
        })
      : owned;
    $("studioTrayCount").textContent = studioMode === "material"
      ? tierCards.reduce(function (n, c) { return n + KLP48.Cards.spareOf(c.id); }, 0) + " SPARE \u00b7 " + tierCards.length + " CARDS"
      : owned.length + " / " + KLP48.Cards.POOL.length + " OWNED";

    $("studioStrip").innerHTML = list.map(function (c) {
      const s = KLP48.Cards.starsOf(c.id);
      const slottedN = studioMaterials.filter(function (x) { return x === c.id; }).length;
      const spare = KLP48.Cards.spareOf(c.id);
      const lock = KLP48.Cards.lockedOf(c.id);
      const isTarget = c.id === card.id;
      let cls = "studio-strip-card rarity-" + c.rarity + genClassOf(c) + (isTarget ? " is-target" : "");
      if (studioMode === "material") {
        if (slottedN > 0) cls += " is-slotted";
        if (lock || spare === 0) cls += " is-muted";
      }
      return '<button class="' + cls + '" type="button" data-card="' + c.id + '" aria-label="' + escapeHtml(c.name) + " " + c.rarity + '">' +
        '<span class="col-card rarity-' + c.rarity + genClassOf(c) + plateClassOf(c) + '">' + colCardHtml(c, false) + "</span>" +
        '<span class="studio-strip-meta">' +
          '<span class="studio-strip-stars">' + starGlyphs(s) + "</span>" +
          '<span class="studio-strip-sub">' +
            (isTarget ? "TARGET" : "x" + KLP48.Cards.owned(c.id)) +
            (studioMode === "material" ? (spare > 0 ? " \u00b7 +" + spare : " \u00b7 NO SPARE") : "") +
          "</span>" +
        "</span>" +
        (studioMode === "material" && slottedN > 0 ? '<span class="studio-strip-slot">SLOTTED' + (slottedN > 1 ? " \u00d7" + slottedN : "") + "</span>" : "") +
        (lock ? '<span class="studio-strip-lock" aria-hidden="true">' + LOCK_SVG + "</span>" : "") +
      "</button>";
    }).join("");
  }

  function renderCards() {
    const isStudio = cardsTab === "studio";
    $("cardsDeckPanel").hidden = isStudio;
    $("cardsTray").hidden = isStudio;
    $("cardsStudioView").hidden = !isStudio;
    const fanName = $("cardsFanName");
    if (fanName) fanName.textContent = playerName();
    if (isStudio) {
      renderStudio();
      return;
    }
    renderUnitDeck();
  }

  function renderCardBrowser(viewKey) {
    const view = cardViews[viewKey];
    const ids = CARD_VIEW_IDS[viewKey];
    const pool = KLP48.Cards.POOL;
    const ownedIds = pool.filter(function (c) { return KLP48.Cards.owned(c.id) > 0; });
    $(ids.owned).textContent = ownedIds.length;
    $(ids.total).textContent = pool.length;

    const order = RARITY_ORDER;
    const cards = pool
      .filter(function (c) {
        if (!view.gallery && KLP48.Cards.owned(c.id) === 0) return false;
        return (view.filter === "all" || c.rarity === view.filter) &&
          (view.gen === "all" || c.gen === view.gen);
      })
      .slice()
      .sort(function (a, b) {
        return order[b.rarity] - order[a.rarity] || a.name.localeCompare(b.name);
      });

    const grid = $(ids.grid);
    grid.innerHTML = cards.length ? cards.map(function (c) {
      const count = KLP48.Cards.owned(c.id);
      const locked = !view.gallery && count === 0;
      return (
        '<button class="col-card rarity-' + c.rarity + genClassOf(c) + (plateClassOf(c)) + (locked ? " locked" : "") + '" type="button" data-card="' + c.id + '">' +
          colCardHtml(c, locked, { isNew: !locked && KLP48.Cards.isNew(c.id) }) +
        "</button>"
      );
    }).join("") : '<p class="cards-empty">' +
      (view.gallery ? "NO CARDS MATCH THIS FILTER." :
       "NO CARDS YET \u00b7 OPEN PACKS IN THE SHOP TO START YOUR COLLECTION.") + "</p>";

    grid.querySelectorAll(".col-card").forEach(function (el) {
      el.addEventListener("click", function () {
        view.featured = el.dataset.card;
        updateCardsSelected(KLP48.Cards.get(view.featured), viewKey);
        markGridSelection(viewKey);
        if (viewKey === "cards") openCardModal(view.featured, viewKey);
      });
    });

    const featured = cards.find(function (c) { return c.id === view.featured; }) ||
      cards.find(function (c) { return KLP48.Cards.owned(c.id) > 0; }) || cards[0] || null;
    view.featured = featured ? featured.id : null;
    updateCardsSelected(featured, viewKey);
    markGridSelection(viewKey);

    $(ids.filters).querySelectorAll(".chip").forEach(function (chip) {
      chip.classList.toggle("selected", chip.dataset.filter === view.filter);
    });
    $(ids.genFilters).querySelectorAll(".chip").forEach(function (chip) {
      chip.classList.toggle("selected", chip.dataset.gen === view.gen);
    });
  }

  function renderGallery() {
    renderCardBrowser("gallery");
  }

  function openCardModal(cardId, viewKey) {
    const card = KLP48.Cards.get(cardId);
    if (!card) return;
    const count = KLP48.Cards.owned(card.id);
    if (count > 0) KLP48.Cards.markSeen(card.id);
    const gallery = cardViews[viewKey || "cards"].gallery;
    const locked = !gallery && count === 0;
    const rarity = KLP48.Cards.RARITIES[card.rarity];
    const visual = $("cardModalVisual");
    visual.className = "col-card modal-card-preview rarity-" + card.rarity + genClassOf(card) + plateClassOf(card) + (locked ? " locked" : "");
    visual.innerHTML = colCardHtml(card, locked, { gen: true });
    const stars = KLP48.Cards.starsOf(card.id);
    $("cardModalName").textContent = locked ? "???" : card.name.toUpperCase();
    $("cardModalTier").textContent = "TIER " + card.rarity;
    $("cardModalTheme").textContent = (card.category || "—").toUpperCase();
    $("cardModalStatus").textContent = count > 0 ? "UNLOCKED" : "NOT OWNED";
    $("cardModalStatus").classList.toggle("is-locked", count === 0);
    $("cardModalRarity").textContent = rarity.label + " · TIER " + card.rarity;
    $("cardModalRarity").style.color = rarity.color;
    $("cardModalStars").textContent = "\u2605".repeat(rarity.stars) + "\u2606".repeat(5 - rarity.stars);
    $("cardModalStarPill").textContent = "CARD STAR \u2605" + (count > 0 ? stars : "—") + " / \u26055";
    $("cardModalFlavor").textContent = locked ? "Not collected yet. Open daily packs and clear songs to find it." : '"' + card.flavor + '"';
    $("cardModalCategory").textContent = (card.category || "—").toUpperCase();
    const equipped = count > 0 && prepDeckIds(prepUnitIndex()).indexOf(card.id) >= 0;
    $("cardModalRole").textContent = count === 0 ? "NOT OWNED" : equipped ? "EQUIPPED · UNIT " + (prepUnitIndex() + 1) : "IN COLLECTION";
    $("cardModalOwned").textContent = locked ? "—" : "×" + count;
    $("cardModalAppeal").textContent = locked ? "—" : card.appeal;
    $("cardModalCount").textContent = count;
    $("cardModalSkillHead").textContent = "STAGE BONUS · " + (locked ? "LOCKED" : card.name.toUpperCase());
    $("cardModalBonus").textContent = locked
      ? "Collect this card from packs to unlock its stage bonus details."
      : "When " + card.name + " is your oshi, her SSR stage card boosts rhythm score by +" + stageBonusFor(card) + "%.";
    modalCardId = card.id;
    const step = count > 0 ? KLP48.Cards.starStep(card.rarity, stars) : null;
    $("cardModalStudioBtn").hidden = count === 0;
    $("cardModalCost").textContent = step && step.needed ? "P " + step.cost : "MAX \u2605";
    if (currentScreen !== "carddetail") {
      cardDetailReturn = currentScreen === "gallery" ? "gallery" : "cards";
    }
    showScreen("carddetail");
  }

  function closeCardDetail() {
    showScreen(cardDetailReturn || "cards");
  }

  /* ---------- mailbox: reward letters from daily bonuses, missions and events ---------- */

  const MAIL_KINDS = {
    daily: { label: "DAILY", icon: "#i-bonus" },
    mission: { label: "MISSION", icon: "#i-task" },
    event: { label: "EVENT", icon: "#i-gift" }
  };
  let mailFilter = "all";
  let mailSelected = null;

  function mailboxStore() {
    const data = KLP48.Save.data;
    if (!data.mailbox || typeof data.mailbox !== "object" || !Array.isArray(data.mailbox.messages)) {
      data.mailbox = { seq: 0, messages: [] };
    }
    if (typeof data.mailbox.seq !== "number" || !isFinite(data.mailbox.seq)) data.mailbox.seq = 0;
    return data.mailbox;
  }

  function mailboxUnclaimed() {
    return mailboxStore().messages.filter(function (m) { return !m.claimed; }).length;
  }

  function mailboxOpen() {
    const modal = $("mailboxModal");
    return !!modal && modal.classList.contains("show");
  }

  function openMailbox() {
    renderMailbox();
    $("mailboxModal").classList.add("show");
    $("mailboxModal").scrollTop = 0;
  }

  function paintMailboxDot() {
    const dot = document.querySelector("#lobbyFreeBtn .lobby-dot");
    if (dot) dot.hidden = mailboxUnclaimed() <= 0;
  }

  // Adds a reward letter. Daily bonus and mission claims already grant their
  // rewards, so they arrive claimed; a future event can deliver with
  // claimed:false and the player collects it from the CLAIM button.
  function deliverMailboxMessage(msg) {
    if (!msg || typeof msg !== "object") return null;
    const kind = MAIL_KINDS[msg.kind] ? msg.kind : "event";
    const title = String(msg.title || "").trim().slice(0, 80);
    if (!title) return null;
    const points = typeof msg.points === "number" && isFinite(msg.points) && msg.points > 0
      ? Math.round(msg.points) : 0;
    const xp = typeof msg.xp === "number" && isFinite(msg.xp) && msg.xp > 0
      ? Math.round(msg.xp) : 0;
    const diamonds = typeof msg.diamonds === "number" && isFinite(msg.diamonds) && msg.diamonds > 0
      ? Math.round(msg.diamonds) : 0;
    const cardIds = [];
    if (Array.isArray(msg.cardIds)) {
      msg.cardIds.forEach(function (id) {
        if (typeof id === "string" && KLP48.Cards.get(id) && cardIds.indexOf(id) < 0 && cardIds.length < 40) {
          cardIds.push(id);
        }
      });
    }
    if (!points && !xp && !diamonds && !cardIds.length) return null;
    const store = mailboxStore();
    store.seq += 1;
    const entry = {
      id: kind + "-" + Date.now().toString(36) + "-" + store.seq,
      kind: kind,
      title: title,
      body: typeof msg.body === "string" ? msg.body.slice(0, 240) : "",
      points: points,
      xp: xp,
      diamonds: diamonds,
      cardIds: cardIds,
      claimed: !!msg.claimed,
      at: Date.now()
    };
    store.messages.unshift(entry);
    if (store.messages.length > 100) store.messages.length = 100;
    KLP48.Save.save();
    paintMailboxDot();
    if (mailboxOpen()) renderMailbox();
    return entry;
  }

  function mailboxDateText(at) {
    const d = new Date(at || Date.now());
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
  }

  function mailboxCards(msg) {
    return (msg.cardIds || []).map(function (id) { return KLP48.Cards.get(id); }).filter(Boolean);
  }

  function mailboxRewardSummary(msg) {
    const bits = [];
    if (msg.points > 0) bits.push("+" + msg.points.toLocaleString() + " PTS");
    if (msg.xp > 0) bits.push("+" + msg.xp.toLocaleString() + " XP");
    if (msg.diamonds > 0) bits.push("+" + msg.diamonds.toLocaleString() + " GEMS");
    const cards = mailboxCards(msg);
    if (cards.length) bits.push("+" + cards.length + " CARD" + (cards.length === 1 ? "" : "S"));
    return bits.join(" \u00b7 ");
  }

  function mailboxTag(msg) {
    const cards = mailboxCards(msg);
    if (cards.length) return cards.length + " PACK" + (cards.length === 1 ? "" : "S");
    if (msg.diamonds > 0) return "GEMS";
    if (msg.xp > 0) return "XP";
    if (msg.points > 0) return "POINTS";
    return "REWARD";
  }

  function mailboxRowHtml(msg) {
    const meta = MAIL_KINDS[msg.kind] || MAIL_KINDS.event;
    const selected = msg.id === mailSelected;
    return (
      '<article class="mail-row is-' + msg.kind + (msg.claimed ? " is-claimed" : " is-unclaimed") + (selected ? " is-selected" : "") + '"' +
        ' data-mail-id="' + escapeHtml(msg.id) + '" role="button" tabindex="0" aria-pressed="' + (selected ? "true" : "false") + '">' +
        '<span class="mail-row-ico" aria-hidden="true"><svg><use href="' + meta.icon + '"/></svg></span>' +
        '<span class="mail-row-copy">' +
          '<span class="mail-row-top"><b class="mail-row-title">' + escapeHtml(msg.title) + '</b>' +
            '<span class="mail-row-tag">' + mailboxTag(msg) + "</span></span>" +
          '<span class="mail-row-meta"><span class="mail-row-sender">' + meta.label + "</span>" +
            '<span class="mail-row-summary">' + (mailboxRewardSummary(msg) || "REWARD") + "</span></span>" +
        "</span>" +
        '<time class="mail-row-date" datetime="' + new Date(msg.at || Date.now()).toISOString() + '">' + mailboxDateText(msg.at) + "</time>" +
        (msg.claimed
          ? '<span class="mail-row-done" aria-label="Received">&#10003;</span>'
          : '<button class="mail-row-btn" type="button" data-mail-claim="' + escapeHtml(msg.id) + '" aria-label="Receive reward">&#8595;</button>') +
      "</article>"
    );
  }

  function mailboxAttachHtml(msg) {
    const cards = mailboxCards(msg);
    const parts = [];
    if (msg.points > 0) {
      parts.push('<span class="mail-big-reward is-pts"><i class="mail-big-ico">P</i><b>+' + msg.points.toLocaleString() + "</b><small>POINTS</small></span>");
    }
    if (msg.xp > 0) {
      parts.push('<span class="mail-big-reward is-xp"><i class="mail-big-ico">XP</i><b>+' + msg.xp.toLocaleString() + "</b><small>FAN XP</small></span>");
    }
    if (msg.diamonds > 0) {
      parts.push('<span class="mail-big-reward is-gems"><i class="mail-big-ico"><svg aria-hidden="true"><use href="#i-diamond"/></svg></i><b>+' + msg.diamonds.toLocaleString() + "</b><small>DIAMONDS</small></span>");
    }
    cards.forEach(function (card) {
      parts.push(
        '<span class="mail-card mail-card-big rarity-' + card.rarity + '">' +
          '<span class="mail-card-art" style="background-image:url(' + card.art + ')"></span>' +
          '<span class="mail-card-badge">' + card.rarity + "</span>" +
          "<em>" + escapeHtml(card.name.toUpperCase()) + "</em>" +
        "</span>"
      );
    });
    return parts.join("");
  }

  function mailDetailHtml(msg) {
    if (!msg) {
      return (
        '<div class="mail-letter mail-letter-empty">' +
          '<span class="mail-letter-empty-ico" aria-hidden="true"><svg><use href="#i-mail"/></svg></span>' +
          "<b>NO LETTER SELECTED</b>" +
          "<span>Claim your daily bonus or clear a mission and the reward letter lands here.</span>" +
        "</div>"
      );
    }
    const meta = MAIL_KINDS[msg.kind] || MAIL_KINDS.event;
    const summary = mailboxRewardSummary(msg);
    const body = msg.body || "Thank you for being part of Bintang Ritma. Your " + meta.label.toLowerCase() + " reward is attached to this letter.";
    return (
      '<article class="mail-letter is-' + msg.kind + '">' +
        '<div class="mail-letter-band" aria-hidden="true"><span class="mail-letter-seal"><svg><use href="#i-heart"/></svg></span></div>' +
        '<div class="mail-letter-head">' +
          '<div class="mail-letter-title">' +
            "<small>KLP48 OFFICIAL \u00b7 " + meta.label + "</small>" +
            "<h2>" + escapeHtml(msg.title) + "</h2>" +
            '<time datetime="' + new Date(msg.at || Date.now()).toISOString() + '">' + mailboxDateText(msg.at) + "</time>" +
          "</div>" +
          '<span class="mail-stamp" aria-hidden="true">KLP48<br>' + mailboxDateText(msg.at).replace(/ \d{4}$/, "") + '<br>AIRMAIL</span>' +
        "</div>" +
        '<span class="mail-letter-rule" aria-hidden="true"></span>' +
        '<p class="mail-letter-body">' + escapeHtml(body) + "</p>" +
        '<div class="mail-attach">' +
          "<small>ATTACHED REWARD" + (summary ? " \u00b7 " + summary : "") + "</small>" +
          '<div class="mail-attach-grid">' + mailboxAttachHtml(msg) + "</div>" +
        "</div>" +
        '<div class="mail-letter-foot">' +
          (msg.claimed
            ? '<span class="mail-received-tag">REWARD RECEIVED</span>'
            : '<button class="mail-receive" type="button" data-mail-claim="' + escapeHtml(msg.id) + '">RECEIVE REWARD</button>') +
        "</div>" +
      "</article>"
    );
  }

  function renderMailDetail(msg) {
    const detail = $("mailDetail");
    if (!detail) return;
    detail.innerHTML = mailDetailHtml(msg);
  }

  function renderMailbox() {
    const list = $("mailList");
    if (!list) return;
    const all = mailboxStore().messages.slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    const shown = all.filter(function (m) { return mailFilter === "all" || m.kind === mailFilter; });
    const unclaimed = all.filter(function (m) { return !m.claimed; }).length;
    const count = $("mailCount");
    if (count) {
      count.textContent = shown.length + " MESSAGE" + (shown.length === 1 ? "" : "S");
    }
    const kindCounts = { all: all.length, daily: 0, mission: 0, event: 0 };
    all.forEach(function (m) { if (kindCounts[m.kind] != null) kindCounts[m.kind] += 1; });
    const tabs = $("mailTabs");
    if (tabs) {
      tabs.querySelectorAll(".mail-tab").forEach(function (tab) {
        const on = tab.dataset.mailTab === mailFilter;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
        const badge = tab.querySelector(".mail-tab-count");
        if (badge) badge.textContent = kindCounts[tab.dataset.mailTab] || 0;
      });
    }
    if (mailSelected && !shown.some(function (m) { return m.id === mailSelected; })) mailSelected = null;
    if (!mailSelected && shown.length) mailSelected = shown[0].id;
    const selectedMsg = shown.find(function (m) { return m.id === mailSelected; }) || null;
    if (!shown.length) {
      const label = mailFilter === "all" ? "Your mailbox is empty." : "No " + mailFilter + " messages yet.";
      list.innerHTML =
        '<div class="mail-empty">' +
          '<span class="mail-empty-ico" aria-hidden="true"><svg><use href="#i-mailbox"/></svg></span>' +
          "<b>" + label + "</b>" +
          "<span>Claim your daily bonus or clear a mission and the reward letter lands here.</span>" +
          '<button class="mail-empty-btn" type="button" data-mail-daily>DAILY BONUS</button>' +
        "</div>";
    } else {
      list.innerHTML = shown.map(mailboxRowHtml).join("");
    }
    renderMailDetail(selectedMsg);
    const note = $("mailUnclaimedNote");
    if (note) note.textContent = unclaimed + " UNOPENED REWARD" + (unclaimed === 1 ? "" : "S") + " READY";
    const claimAll = $("mailClaimAll");
    if (claimAll) claimAll.disabled = unclaimed === 0;
    paintMailboxDot();
  }

  function selectMailboxMessage(id) {
    if (!id || id === mailSelected) return;
    const msg = mailboxStore().messages.find(function (m) { return m.id === id; });
    if (!msg) return;
    mailSelected = id;
    const list = $("mailList");
    if (list) {
      list.querySelectorAll(".mail-row").forEach(function (row) {
        const on = row.dataset.mailId === id;
        row.classList.toggle("is-selected", on);
        row.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    renderMailDetail(msg);
    if (window.matchMedia("(max-width: 700px)").matches) {
      const detail = $("mailDetail");
      if (detail && detail.scrollIntoView) detail.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }

  function grantMailboxMessage(msg, seen) {
    const cards = [];
    (msg.cardIds || []).forEach(function (cardId) {
      const card = KLP48.Cards.get(cardId);
      if (!card) return;
      const isNew = KLP48.Cards.owned(cardId) === 0 && !seen[cardId];
      KLP48.Save.data.cards[cardId] = KLP48.Cards.owned(cardId) + 1;
      if (isNew) KLP48.Cards.markNew(cardId);
      seen[cardId] = true;
      cards.push({ card: card, isNew: isNew });
    });
    if (msg.points > 0) KLP48.Save.data.points += msg.points;
    if (msg.xp > 0) KLP48.Save.earnXp(msg.xp);
    if (msg.diamonds > 0) KLP48.Save.earnDiamonds(msg.diamonds);
    return cards;
  }

  function claimMailboxMessage(id) {
    const store = mailboxStore();
    const msg = store.messages.find(function (m) { return m.id === id; });
    if (!msg || msg.claimed) return false;
    const cards = grantMailboxMessage(msg, {});
    msg.claimed = true;
    KLP48.Save.save();
    refreshHeader();
    renderMailbox();
    if (cards.length || msg.points || msg.xp || msg.diamonds) {
      openRewardModal({ points: msg.points || 0, xp: msg.xp || 0, diamonds: msg.diamonds || 0, cards: cards }, {
        eyebrow: "MAILBOX REWARD",
        sub: msg.title + " \u2014 reward delivered from your mailbox."
      });
    }
    return true;
  }

  function claimAllMailbox() {
    const pending = mailboxStore().messages.filter(function (m) { return !m.claimed; });
    if (!pending.length) return false;
    const totals = { points: 0, xp: 0, diamonds: 0, cards: [] };
    const seen = {};
    pending.forEach(function (msg) {
      totals.cards = totals.cards.concat(grantMailboxMessage(msg, seen));
      totals.points += msg.points || 0;
      totals.xp += msg.xp || 0;
      totals.diamonds += msg.diamonds || 0;
      msg.claimed = true;
    });
    KLP48.Save.save();
    refreshHeader();
    renderMailbox();
    if (totals.cards.length || totals.points || totals.xp || totals.diamonds) {
      openRewardModal(totals, {
        eyebrow: "MAILBOX REWARDS",
        sub: pending.length + " reward letter" + (pending.length === 1 ? "" : "s") + " collected from your mailbox."
      });
    }
    return pending.length;
  }

  KLP48.Mailbox = {
    deliver: deliverMailboxMessage,
    claim: claimMailboxMessage,
    claimAll: claimAllMailbox,
    render: renderMailbox,
    unclaimedCount: mailboxUnclaimed,
    messages: function () { return mailboxStore().messages; }
  };

  /* ---------- daily rewards ---------- */

  // Board icon + friendly label for a passport day's featured reward.
  const DAILY_FEATURE_ICON = {
    points: "#i-star", gems: "#i-gem", diamonds: "#i-diamond", sr: "#i-cards"
  };
  function dailyRewardText(r) {
    const bits = [];
    if (r.points > 0) bits.push(r.points.toLocaleString() + " points");
    if (r.gems > 0) bits.push(r.gems + " gems");
    if (r.diamonds > 0) bits.push(r.diamonds + " diamonds");
    const pack = r.cards + r.sr;
    if (pack > 0) bits.push(pack + " card" + (pack === 1 ? "" : "s") + (r.sr > 0 ? " incl. SR" : ""));
    return bits.join(", ");
  }
  function dailyPreviewLabel(kind) {
    if (kind === "gems") return "Gems Bonus";
    if (kind === "diamonds") return "Diamond Bonus";
    if (kind === "sr") return "Guaranteed SR Card";
    return "Welcome Bonus Points";
  }

  function openDaily(pane) {
    const modal = $("dailyModal");
    if (!modal) return;
    // the lobby has one entry for the check-in board and one for the mission
    // board, so the popup only shows the board that was asked for
    const view = pane === "mission" ? "mission" : "checkin";
    if (view === "mission") missionScope = "daily";
    modal.dataset.pane = view;
    $("dailyModalTitle").textContent = view === "mission" ? "DAILY MISSIONS" : "DAILY LOGIN BONUS";
    modal.classList.add("show");
    modal.scrollTop = 0;
    updateDaily();
    renderMissions();
  }

  function updateDaily() {
    const daily = KLP48.Save.data.daily;
    const claimable = KLP48.Cards.canClaim();
    const continues = daily.lastClaim === KLP48.Cards.yesterdayStr();
    const doneDays = claimable ? (continues ? daily.streak : 0) : Math.max(0, daily.streak);
    const todayDay = claimable
      ? Math.min(continues ? daily.streak + 1 : 1, 30)
      : Math.max(1, Math.min(daily.streak, 30));
    const next = claimable ? "READY" : KLP48.Cards.timeUntilNextClaim();
    const shown = Math.min(doneDays, 30);
    const now = new Date();
    const mon = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][now.getMonth()];

    const passport = $("dailyPassportMonth");
    if (passport) passport.textContent = mon + " LOGIN PASSPORT \u00b7 30 STAMPS";
    const claimed = $("dailyClaimedCount");
    if (claimed) claimed.textContent = shown + " / 30 CLAIMED";
    const md = $("dailyMonthDay");
    if (md) md.textContent = "MONTH " + (now.getMonth() + 1) + " (" + mon + ") \u00b7 DAY " + todayDay;

    const streakEl = $("dailyStreak");
    if (streakEl) streakEl.textContent = daily.streak;
    const railNext = $("dailyRailNext");
    if (railNext) railNext.textContent = next;
    const btn = $("dailyClaimBtn");
    if (btn) {
      btn.disabled = !claimable;
      btn.textContent = claimable ? "CLAIM DAY " + todayDay + " REWARD" : "CLAIMED \u2014 COME BACK TOMORROW";
    }

    // Sidebar preview mirrors exactly what claiming today's day would grant.
    const prev = KLP48.Cards.dailyReward(todayDay);
    const prevFeat = KLP48.Cards.dailyFeatured(prev);
    const preview = $("dailyPreview");
    if (preview) {
      preview.className = "daily-preview is-" + prevFeat.kind;
      const pv = prevFeat.kind === "sr" ? "SR \u00d71" : "+" + prevFeat.amount.toLocaleString();
      preview.innerHTML =
        '<span class="daily-preview-ico"><svg aria-hidden="true"><use href="' + DAILY_FEATURE_ICON[prevFeat.kind] + '"/></svg></span>' +
        "<b>" + pv + "</b>" +
        "<small>" + dailyPreviewLabel(prevFeat.kind) + "</small>";
    }

    // 30-cell passport grid, one featured real reward stamped per day.
    const cal = $("dailyCal");
    const sig = doneDays + "|" + todayDay + "|" + claimable;
    if (cal && sig !== dailyCalSig) {
      dailyCalSig = sig;
      let cells = "";
      for (let day = 1; day <= 30; day++) {
        const r = KLP48.Cards.dailyReward(day);
        const f = KLP48.Cards.dailyFeatured(r);
        const cls = "cal-cell is-" + f.kind + (day <= doneDays ? " is-done" : "") + (day === todayDay ? " is-today" : "");
        const flag = day === todayDay
          ? '<span class="cal-flag">TODAY</span>'
          : day <= doneDays ? '<span class="cal-check" aria-hidden="true">\u2713</span>' : "";
        const val = f.kind === "sr" ? "SR \u00d7" + f.amount : "+" + f.amount.toLocaleString();
        cells += '<div class="' + cls + '" role="img" aria-label="Day ' + day + ": " + dailyRewardText(r) +
          (day === todayDay ? ", today" : day <= doneDays ? ", claimed" : "") + '">' +
          '<span class="cal-num">' + day + "</span>" + flag +
          '<span class="cal-ico"><svg aria-hidden="true"><use href="' + DAILY_FEATURE_ICON[f.kind] + '"/></svg></span>' +
          "<b>" + val + "</b>" +
          '<small><svg aria-hidden="true"><use href="#i-cards"/></svg>&times;' + (r.cards + r.sr) + "</small>" +
        "</div>";
      }
      cal.innerHTML = cells;
    }

    // Milestone strip: 5 / 10 / 15 / 20 / 25 day bonuses with a countdown.
    const strip = $("dailyMilestones");
    if (strip) {
      let ms = "";
      [5, 10, 15, 20, 25].forEach(function (d) {
        const m = KLP48.Cards.DAILY_MILESTONES[d];
        const reached = shown >= d;
        const left = Math.max(0, d - shown);
        const amt = m.type === "sr" ? "SR \u00d71" : m.type === "points" ? "+" + m.amount.toLocaleString() : "+" + m.amount;
        ms += '<div class="ms-card is-' + m.type + (reached ? " is-done" : "") + '" role="img" aria-label="Day ' + d + " milestone: " + amt + '">' +
          '<span class="ms-days">' + d + " DAYS</span>" +
          '<span class="ms-ico"><svg aria-hidden="true"><use href="' + DAILY_FEATURE_ICON[m.type === "sr" ? "sr" : m.type] + '"/></svg></span>' +
          "<b>" + amt + "</b>" +
          '<small>' + (reached ? "CLAIMED" : left + "d left") + "</small>" +
        "</div>";
      });
      strip.innerHTML = ms;
    }
  }

  /* ---------- missions (task board beside the daily pack) ---------- */

  // Mission progress is read from the save instead of a separate counter, so
  // older saves pick it up for free.
  // Mission progress counts only today's activity: the save snapshots the
  // lifetime counters when the day rolls over, so the difference is today's.
  let missionScope = "daily";

  function missionStore(scope) {
    return scope === "weekly" ? KLP48.Save.weeklyEnsureWeek() : KLP48.Save.missionsEnsureDay();
  }

  function missionMetric(metric, scope) {
    const data = KLP48.Save.data;
    const store = missionStore(scope || missionScope);
    const base = store.base || { plays: 0, cards: 0, claims: 0 };
    if (metric === "plays") return Math.max(0, data.stats.totalPlays - base.plays);
    if (metric === "cards") return Math.max(0, ownedCardCount() - base.cards);
    if (metric === "best") return store.best || 0;
    if (metric === "claims") return Math.max(0, data.daily.totalClaims - base.claims);
    return 0;
  }

  function missionsFor(scope) {
    const store = missionStore(scope);
    return scope === "weekly" ? KLP48.weeklyMissions(store.week) : KLP48.dailyMissions(store.day);
  }

  function todayMissions() {
    return missionsFor("daily");
  }

  function timeUntilNextWeek() {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const offset = (next.getDay() + 6) % 7;
    next.setDate(next.getDate() - offset + 7);
    const s = Math.max(0, Math.floor((next - now) / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  function missionResetText() {
    return missionScope === "weekly" ? timeUntilNextWeek() : KLP48.Cards.timeUntilNextClaim();
  }

  function renderMissions() {
    const scope = missionScope;
    const store = missionStore(scope);
    const list = missionsFor(scope);
    const claimed = store.claimed;
    let readyCount = 0;
    $("missionList").innerHTML = list.map(function (m) {
      const value = Math.min(missionMetric(m.metric, scope), m.target);
      const isDone = !!claimed[m.id];
      const ready = !isDone && value >= m.target;
      if (ready) readyCount++;
      const pct = isDone ? 100 : (m.target ? Math.round(value / m.target * 100) : 100);
      const frac = isDone ? m.target.toLocaleString("en-US") + "/" + m.target.toLocaleString("en-US")
        : value.toLocaleString("en-US") + "/" + m.target.toLocaleString("en-US");
      const cardCount = m.cards || 1;
      return (
        '<article class="mission-item' + (isDone ? " is-claimed" : ready ? " is-ready" : "") + '">' +
          '<span class="mission-check" aria-hidden="true"><svg><use href="#' + (isDone ? "i-check" : m.icon) + '"/></svg></span>' +
          '<div class="mission-body">' +
            '<div class="mission-top"><b>' + m.title + "</b></div>" +
            "<small>" + m.desc + "</small>" +
            '<div class="mission-progress"><span class="mission-bar"><i style="width:' + pct + '%"></i></span><em>' + frac + "</em></div>" +
          "</div>" +
          '<div class="mission-reward" aria-label="Reward: ' + m.reward + ' points, ' + m.xp + ' XP, ' + cardCount + ' free card' + (cardCount === 1 ? "" : "s") + ' and ' + m.diamonds + ' diamonds">' +
            '<span class="mission-reward-pts"><i>P</i><b>' + m.reward.toLocaleString("en-US") + "</b><small>PTS</small></span>" +
            '<span class="mission-reward-extra">' +
              '<span class="reward-xp"><i>XP</i><b>+' + m.xp.toLocaleString("en-US") + "</b></span>" +
              '<span class="reward-card"><svg aria-hidden="true"><use href="#i-cards"/></svg><b>' + cardCount + "</b></span>" +
              '<span class="reward-gem"><svg aria-hidden="true"><use href="#i-diamond"/></svg><b>+' + m.diamonds.toLocaleString("en-US") + "</b></span>" +
            "</span>" +
          "</div>" +
          '<button class="mission-claim" type="button" data-mission="' + m.id + '"' + (ready ? "" : " disabled") + ">" +
            (isDone ? "CLAIMED" : ready ? "CLAIM" : "GO") +
          "</button>" +
        "</article>"
      );
    }).join("");

    $("missionResetIn").textContent = missionResetText();
    const headSmall = $("missionHeadSmall");
    if (headSmall) headSmall.textContent = scope === "weekly" ? "WEEKLY MISSIONS" : "DAILY MISSIONS";
    const helpNote = $("missionHelpNote");
    if (helpNote && !helpNote.hidden) {
      helpNote.textContent = scope === "weekly"
        ? "Five weekly tasks reset on Monday. Claim each one as it clears."
        : "Five daily tasks reset at midnight. Claim each one as it clears.";
    }
    const claimAll = $("missionClaimAllBtn");
    if (claimAll) {
      claimAll.disabled = readyCount === 0;
      claimAll.textContent = readyCount ? "CLAIM ALL (" + readyCount + ")" : "NO TASKS READY";
    }
    document.querySelectorAll("[data-mission-tab]").forEach(function (btn) {
      const on = btn.dataset.missionTab === scope;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
  }

  function claimMission(id) {
    const scope = missionScope;
    const store = missionStore(scope);
    const mission = missionsFor(scope).find(function (m) { return m.id === id; });
    if (!mission || store.claimed[id]) return;
    if (missionMetric(mission.metric, scope) < mission.target) return;
    store.claimed[id] = true;
    const cardCount = mission.cards || 1;
    KLP48.Save.earn(mission.reward);
    KLP48.Save.earnXp(mission.xp || 0);
    KLP48.Save.earnDiamonds(mission.diamonds || 0);
    const cards = [];
    const drawTaken = {};
    for (let i = 0; i < cardCount; i++) {
      cards.push(KLP48.Cards.grantRandom(null, KLP48.Cards.STARTER_WEIGHTS, KLP48.Cards.FREE_POOL, drawTaken));
    }
    const rewardLine = "+" + mission.reward + " points, +" + (mission.xp || 0) + " XP, " +
      cardCount + " free card" + (cardCount === 1 ? "" : "s") + " and +" + (mission.diamonds || 0) + " diamonds";
    deliverMailboxMessage({
      kind: "mission",
      title: "MISSION \u00b7 " + mission.title,
      body: mission.desc + " \u2014 cleared for " + rewardLine + ".",
      points: mission.reward,
      xp: mission.xp || 0,
      diamonds: mission.diamonds || 0,
      cardIds: cards.map(function (c) { return c.card.id; }),
      claimed: true
    });
    refreshHeader();
    renderMissions();
    openRewardModal({ points: mission.reward, xp: mission.xp || 0, diamonds: mission.diamonds || 0, cards: cards }, {
      eyebrow: "MISSION COMPLETE",
      sub: mission.title + " cleared \u2014 " + rewardLine + "! Free cards come from Kerana Ku Suka or Green Flash."
    });
  }

  function claimAllMissions() {
    const scope = missionScope;
    const store = missionStore(scope);
    const ready = missionsFor(scope).filter(function (m) {
      return !store.claimed[m.id] && missionMetric(m.metric, scope) >= m.target;
    });
    if (!ready.length) return;
    const cards = [];
    const drawTaken = {};
    let points = 0, xp = 0, diamonds = 0;
    ready.forEach(function (mission) {
      store.claimed[mission.id] = true;
      const cardCount = mission.cards || 1;
      const missionCards = [];
      points += mission.reward;
      xp += mission.xp || 0;
      diamonds += mission.diamonds || 0;
      for (let i = 0; i < cardCount; i++) {
        const drawn = KLP48.Cards.grantRandom(null, KLP48.Cards.STARTER_WEIGHTS, KLP48.Cards.FREE_POOL, drawTaken);
        missionCards.push(drawn);
        cards.push(drawn);
      }
      const rewardLine = "+" + mission.reward + " points, +" + (mission.xp || 0) + " XP, " +
        cardCount + " free card" + (cardCount === 1 ? "" : "s") + " and +" + (mission.diamonds || 0) + " diamonds";
      deliverMailboxMessage({
        kind: "mission",
        title: "MISSION \u00b7 " + mission.title,
        body: mission.desc + " \u2014 cleared for " + rewardLine + ".",
        points: mission.reward,
        xp: mission.xp || 0,
        diamonds: mission.diamonds || 0,
        cardIds: missionCards.map(function (c) { return c.card.id; }),
        claimed: true
      });
    });
    KLP48.Save.earn(points);
    KLP48.Save.earnXp(xp);
    KLP48.Save.earnDiamonds(diamonds);
    refreshHeader();
    renderMissions();
    openRewardModal({ points: points, xp: xp, diamonds: diamonds, cards: cards }, {
      eyebrow: "MISSIONS COMPLETE",
      sub: ready.length + " task" + (ready.length === 1 ? "" : "s") + " cleared \u2014 +" + points.toLocaleString("en-US") +
        " points, +" + xp.toLocaleString("en-US") + " XP, " + cards.length + " free card" + (cards.length === 1 ? "" : "s") +
        " and +" + diamonds.toLocaleString("en-US") + " diamonds. Free cards come from Kerana Ku Suka or Green Flash."
    });
  }

  /* ---------- shop ---------- */

  function msUntilNextMidnight() {
    const now = Date.now();
    const d = new Date(now);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - now;
  }

  // The free pack resets at 12:00 AM local time: once claimed today it stays
  // locked until tomorrow's midnight.
  function freePackLeft(field) {
    const freeAt = KLP48.Save.data.shop[field || "freeAt"] || 0;
    const now = Date.now();
    const d = new Date(now);
    const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    if (freeAt < midnight) return 0;
    return Math.max(0, new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() - now);
  }

  function clockText(ms) {
    const total = Math.ceil(ms / 1000);
    const h = String(Math.floor(total / 3600)).padStart(2, "0");
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return h + ":" + m + ":" + s;
  }

  function showShopTab(tab) {
    const view = SHOP_VIEW_FOR_TAB[tab];
    if (!view) return;
    shopTab = tab;
    document.querySelectorAll(".shop-tab[data-shop-tab]").forEach(function (btn) {
      const on = btn.dataset.shopTab === tab;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll(".shop-view[data-shop-view]").forEach(function (el) {
      el.hidden = el.dataset.shopView !== view;
    });
    renderShop();
  }

  function renderShop() {
    const points = KLP48.Save.points();
    $("shopPoints").textContent = points.toLocaleString();

    const left = freePackLeft();
    const clock = clockText(msUntilNextMidnight());

    // FREE PACK tab: the same timer drives the badge, big button and schedule.
    const freeBig = $("shopFreeBigBtn");
    freeBig.disabled = left > 0;
    freeBig.classList.toggle("is-locked", left > 0);
    $("shopFreeBigText").textContent = left > 0 ? "NEXT PACK IN " + clockText(left) : "CLAIM FREE PACK";
    $("freeReadyPill").textContent = left > 0 ? "NEXT PACK IN " + clockText(left) : "READY TO CLAIM NOW";
    $("freeReadyPill").classList.toggle("is-locked", left > 0);
    $("freeSchedStatus").textContent = left > 0 ? clockText(left) : "READY";
    $("freeSchedStatus").classList.toggle("is-wait", left > 0);
    $("freeSchedClock").textContent = clock;

    const leftGreen = freePackLeft("freeGreenAt");
    const greenBig = $("shopFreeGreenBtn");
    greenBig.disabled = leftGreen > 0;
    greenBig.classList.toggle("is-locked", leftGreen > 0);
    $("shopFreeGreenBigText").textContent = leftGreen > 0 ? "NEXT PACK IN " + clockText(leftGreen) : "CLAIM FREE PACK";
    $("freeGreenReadyPill").textContent = leftGreen > 0 ? "NEXT PACK IN " + clockText(leftGreen) : "READY TO CLAIM NOW";
    $("freeGreenReadyPill").classList.toggle("is-locked", leftGreen > 0);
    $("freeGreenSchedStatus").textContent = leftGreen > 0 ? clockText(leftGreen) : "READY";
    $("freeGreenSchedStatus").classList.toggle("is-wait", leftGreen > 0);

    // Paid packs: the price stays on the card, the meta line says what is
    // inside or how many points are still missing.
    const single = SHOP_PACKS.single;
    const singleBtn = $("shopSingleBtn");
    singleBtn.disabled = points < single.cost;
    singleBtn.classList.toggle("is-locked", points < single.cost);
    $("shopSingleMeta").textContent = points < single.cost
      ? "NEED " + (single.cost - points).toLocaleString() + " MORE PTS"
      : "3 CARDS";

    const mega = SHOP_PACKS.mega;
    const megaBtn = $("shopMegaBtn");
    megaBtn.disabled = points < mega.cost;
    megaBtn.classList.toggle("is-locked", points < mega.cost);
    $("shopMegaMeta").textContent = points < mega.cost
      ? "NEED " + (mega.cost - points).toLocaleString() + " MORE PTS"
      : "10 CARDS \u00b7 1 SR+";

    // Showcase tiers (Card Pack 5 / 10 / 30): price stays on the card, the
    // button just locks until the wallet can cover it.
    [["shopPack5Btn", "pack5"], ["shopPack10Btn", "pack10"], ["shopPack30Btn", "pack30"]].forEach(function (pair) {
      const btn = $(pair[0]);
      if (!btn) return;
      const need = points < SHOP_PACKS[pair[1]].cost;
      btn.disabled = need;
      btn.classList.toggle("is-locked", need);
    });

    // Daily gifts: the hero band, the FREE PACK page and the schedule share one
    // midnight reset per gift.
    const leftPts = freePackLeft("dailyPtsAt");
    setDailyClaim("dailyPtsBtn", "dailyPtsText", leftPts);
    setFreeClaimRow("shopFreePtsBtn", "shopFreePtsText", "freePtsReadyPill", "freePtsSchedStatus", leftPts);
    const leftDmd = freePackLeft("dailyDmdAt");
    setDailyClaim("dailyDmdBtn", "dailyDmdText", leftDmd);
    setFreeClaimRow("shopFreeDmdBtn", "shopFreeDmdText", "freeDmdReadyPill", "freeDmdSchedStatus", leftDmd);
    setDailyClaim("dailyKeranaBtn", "dailyKeranaText", left);

    // SPECIAL tab mirrors the mega button; CURRENCY / MY STORE show live wallets.
    const specialBtn = $("shopSpecialMegaBtn");
    if (specialBtn) {
      specialBtn.disabled = points < mega.cost;
      specialBtn.classList.toggle("is-locked", points < mega.cost);
      const sm = $("shopSpecialMegaMeta");
      if (sm) sm.textContent = points < mega.cost
        ? "NEED " + (mega.cost - points).toLocaleString() + " MORE PTS"
        : "10 CARDS \u00b7 1 SR+";
    }
    const curDmd = $("currencyDiamonds");
    if (curDmd) curDmd.textContent = KLP48.Save.diamonds().toLocaleString();
    renderStoreSummary();
  }

  function setDailyClaim(btnId, textId, left) {
    const btn = $(btnId);
    if (!btn) return;
    btn.disabled = left > 0;
    btn.classList.toggle("is-locked", left > 0);
    const t = $(textId);
    if (t) t.textContent = left > 0 ? "CLAIMED \u00b7 " + clockText(left) : "CLAIM FREE";
  }

  function setFreeClaimRow(btnId, textId, pillId, schedId, left) {
    const btn = $(btnId);
    if (btn) {
      btn.disabled = left > 0;
      btn.classList.toggle("is-locked", left > 0);
    }
    const t = $(textId);
    if (t) t.textContent = left > 0 ? "NEXT GIFT IN " + clockText(left) : "CLAIM FREE";
    const pill = $(pillId);
    if (pill) {
      pill.textContent = left > 0 ? "NEXT GIFT IN " + clockText(left) : "READY TO CLAIM NOW";
      pill.classList.toggle("is-locked", left > 0);
    }
    const sched = $(schedId);
    if (sched) {
      sched.textContent = left > 0 ? clockText(left) : "READY";
      sched.classList.toggle("is-wait", left > 0);
    }
  }

  function renderStoreSummary() {
    const owned = $("storeOwned");
    if (!owned) return;
    const ownedCount = ownedCardCount();
    const total = KLP48.Cards.POOL.length;
    owned.textContent = String(ownedCount);
    const totalEl = $("storeTotal");
    if (totalEl) totalEl.textContent = String(total);
    const bar = $("storeBar");
    if (bar) bar.style.width = Math.round((ownedCount / total) * 100) + "%";
    const rar = $("storeRar");
    if (rar) {
      rar.innerHTML = KLP48.Cards.RARITY_ORDER.map(function (r) {
        const have = KLP48.Cards.POOL.filter(function (c) {
          return c.rarity === r && KLP48.Cards.owned(c.id) > 0;
        }).length;
        return '<span class="store-rar-chip is-' + r + '"><i>' + r + '</i><b>' + have + "</b></span>";
      }).join("");
    }
  }

  // One free gift per day: stamps the reset timestamp, pays out and shows the
  // reward sheet (no card art, so the modal switches to a claimed summary).
  function claimDailyGift(field, kind) {
    if (freePackLeft(field) > 0) return;
    KLP48.Save.data.shop[field] = Date.now();
    KLP48.Save.save();
    if (kind === "pts") KLP48.Save.earn(DAILY_PTS_GIFT);
    else KLP48.Save.earnDiamonds(DAILY_DMD_GIFT);
    refreshHeader();
    renderShop();
    openRewardModal(kind === "pts"
      ? { points: DAILY_PTS_GIFT, cards: [] }
      : { diamonds: DAILY_DMD_GIFT, cards: [] }, {
      eyebrow: kind === "pts" ? "DAILY BONUS CLAIMED" : "DAILY GIFT CLAIMED",
      sub: kind === "pts"
        ? "+" + DAILY_PTS_GIFT.toLocaleString() + " rhythm points added to your wallet. The next bonus lands after tomorrow's 12:00 AM reset."
        : "+" + DAILY_DMD_GIFT + " diamonds added to your premium wallet. The next gift lands after tomorrow's 12:00 AM reset."
    });
  }

  function claimFreeShopPack(kind) {
    const green = kind === "green";
    const field = green ? "freeGreenAt" : "freeAt";
    if (freePackLeft(field) > 0) return;
    KLP48.Save.data.shop[field] = Date.now();
    KLP48.Save.save();
    const cards = KLP48.Cards.openPack(3, null, KLP48.Cards.STARTER_WEIGHTS,
      green ? KLP48.Cards.GREEN_POOL : KLP48.Cards.KERANA_POOL);
    refreshHeader();
    renderShop();
    openRewardModal({ points: 0, cards: cards }, {
      eyebrow: green ? "GREEN FLASH PACK OPENED" : "FREE PACK OPENED",
      sub: (green ? "Green Flash" : "Kerana Ku Suka") + " free pack claimed. The next one resets at 12:00 AM.",
      pack: true
    });
  }

  function buyShopPack(key) {
    const pack = SHOP_PACKS[key];
    if (!pack || !KLP48.Save.spend(pack.cost)) {
      renderShop();
      return;
    }
    const cards = KLP48.Cards.openPack(pack.cards, pack.minRarity);
    refreshHeader();
    renderShop();
    openRewardModal({ points: 0, cards: cards }, { eyebrow: pack.eyebrow, sub: pack.sub, pack: true });
  }

  function finishPackStage() {
    const modal = document.querySelector(".pack-modal");
    if (modal) modal.classList.remove("is-opening", "is-burst");
    const stage = $("packStage");
    if (stage) stage.hidden = true;
    if (packStageTimer) { clearTimeout(packStageTimer); packStageTimer = null; }
    if (packStageBurstTimer) { clearTimeout(packStageBurstTimer); packStageBurstTimer = null; }
  }

  function burstPackStage() {
    const modal = document.querySelector(".pack-modal");
    if (!modal || !modal.classList.contains("is-opening") || modal.classList.contains("is-burst")) return;
    if (packStageTimer) { clearTimeout(packStageTimer); packStageTimer = null; }
    modal.classList.add("is-burst");
    playPackRipSound();
    packStageBurstTimer = setTimeout(finishPackStage, 720);
  }

  function clearPackStage() {
    if (packStageTimer) { clearTimeout(packStageTimer); packStageTimer = null; }
    if (packStageBurstTimer) { clearTimeout(packStageBurstTimer); packStageBurstTimer = null; }
    const modal = document.querySelector(".pack-modal");
    if (modal) modal.classList.remove("is-opening", "is-burst");
    const stage = $("packStage");
    if (stage) stage.hidden = true;
  }

  function openRewardModal(result, note) {
    note = note || {};
    rewardOnClose = typeof note.onClose === "function" ? note.onClose : null;
    packResults = result.cards || [];
    rewardPage = 0;
    rewardRevealed = packResults.map(function () { return false; });
    rewardHighQueue = [];
    rewardHighOpen = false;
    if (rewardHighTimer) { clearTimeout(rewardHighTimer); rewardHighTimer = null; }
    clearPackStage();
    $("highTierModal").classList.remove("show");
    const count = packResults.length;
    const eyebrowEl = $("rewardEyebrow");
    if (note.noEyebrow) {
      eyebrowEl.hidden = true;
      eyebrowEl.textContent = "";
    } else {
      eyebrowEl.hidden = false;
      eyebrowEl.textContent = (note.eyebrow || "DAILY PACK OPENED") +
        (count ? " \u00b7 " + count + " CARD" + (count === 1 ? "" : "S") : "") +
        (result.points > 0 ? " \u00b7 +" + result.points.toLocaleString() + " PTS" : "");
    }
    $("rewardTitle").textContent = count ? "TAP A CARD TO REVEAL" : "REWARD CLAIMED";
    // Pure wallet claims have no cards to reveal: drop the skip/reveal footer.
    const packFoot = $("rewardModal").querySelector(".pack-foot");
    if (packFoot) packFoot.style.display = count ? "" : "none";
    const subEl = $("rewardSub");
    if (note.noSub) {
      subEl.textContent = "";
      subEl.hidden = true;
    } else {
      subEl.hidden = false;
      subEl.textContent = note.sub ||
        (result.streak > 1
          ? "Daily pack opened \u2014 " + result.streak + "-day streak" + (result.points > 0 ? " with +" + result.points + " bonus points" : "") + "!"
          : "Daily pack opened" + (result.points > 0 ? " \u2014 +" + result.points + " points!" : "."));
    }
    const bonus = $("rewardBonus");
    if (bonus) {
      const chips = [];
      if (result.xp > 0) chips.push('<span class="pack-bonus-chip is-xp"><i>XP</i>+' + result.xp.toLocaleString() + " XP</span>");
      if (result.diamonds > 0) chips.push('<span class="pack-bonus-chip is-gems"><svg aria-hidden="true"><use href="#i-diamond"/></svg>+' + result.diamonds.toLocaleString() + " DIAMONDS</span>");
      if (result.gems > 0) chips.push('<span class="pack-bonus-chip is-gem"><svg aria-hidden="true"><use href="#i-gem"/></svg>+' + result.gems.toLocaleString() + " GEMS</span>");
      bonus.innerHTML = chips.join("");
      bonus.hidden = !chips.length;
    }
    // Big packs are paginated so only 10 cards show per page (the modal fits 10).
    renderRewardPage();
    const packModal = document.querySelector(".pack-modal");
    const wantsPackStage = !!note.pack && count > 0 && packModal &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (wantsPackStage) {
      packModal.classList.add("is-opening");
      $("packStage").hidden = false;
    }
    $("rewardModal").classList.add("show");
  }

  // Renders one page of the reward grid (10 cards). Larger packs (the 20-card
  // starter) page through the rest via the pager within a single rip/reveal session.
  function renderRewardPage() {
    const total = packResults.length;
    const pages = Math.max(1, Math.ceil(total / REWARD_PAGE_SIZE));
    if (rewardPage < 0) rewardPage = 0;
    if (rewardPage > pages - 1) rewardPage = pages - 1;
    const start = rewardPage * REWARD_PAGE_SIZE;
    const slice = packResults.slice(start, start + REWARD_PAGE_SIZE);
    const grid = $("rewardCards");
    grid.className = "pack-cards" + (slice.length > 6 ? " is-many" : "");
    grid.innerHTML = slice.map(function (r) {
      return (
        '<button class="flip-card" type="button" aria-label="Reveal card">' +
          '<span class="flip-inner">' +
            '<span class="flip-face flip-back">' +
              '<svg class="card-back-art" viewBox="0 0 266 372" aria-hidden="true"><use href="#card-back-art"/></svg>' +
            "</span>" +
            '<span class="flip-face flip-front">' +
              '<span class="col-card rarity-' + r.card.rarity + genClassOf(r.card) + plateClassOf(r.card) + '">' + colCardHtml(r.card, false) + "</span>" +
              (r.isNew ? '<span class="new-tag' + (hasCornerBow(r.card) ? " is-left-of-bow" : "") + '">NEW</span>' : "") +
            "</span>" +
          "</span>" +
        "</button>"
      );
    }).join("");
    grid.querySelectorAll(".flip-card").forEach(function (el, i) {
      const gi = start + i;
      const item = packResults[gi];
      if (rewardRevealed[gi] && item && item.card) {
        el.classList.add("flipped");
        el.setAttribute("aria-label", "Revealed " + item.card.name + " " + item.card.rarity);
      }
      el.addEventListener("click", function () { revealPackCard(el, gi); });
    });
    const pager = $("rewardPager");
    if (pager) {
      if (pages > 1) {
        pager.hidden = false;
        $("rewardPageLabel").textContent = (rewardPage + 1) + " / " + pages;
        $("rewardPrev").disabled = rewardPage === 0;
        $("rewardNext").disabled = rewardPage >= pages - 1;
      } else {
        pager.hidden = true;
      }
    }
    updatePackFooter();
  }

  function revealPackCard(el, globalIndex) {
    const item = packResults[globalIndex];
    if (!el || !item || el.classList.contains("flipped")) return;
    el.classList.add("flipped");
    rewardRevealed[globalIndex] = true;
    // Reveal flourish fires as the card turns face-up (throttled so "reveal all"
    // plays a single copy instead of one per card).
    playCardRevealSound();
    el.setAttribute("aria-label", "Revealed " + item.card.name + " " + item.card.rarity);
    if (item.card.rarity === "SSR" && !el.dataset.highShown) {
      el.dataset.highShown = "1";
      rewardHighQueue.push(item);
      if (!rewardHighOpen && !rewardHighTimer) {
        rewardHighTimer = setTimeout(function () {
          rewardHighTimer = null;
          showNextHighTier();
        }, 520);
      }
    }
    updatePackFooter();
  }

  function updatePackFooter() {
    const cards = $("rewardCards").querySelectorAll(".flip-card");
    const pageDone = cards.length > 0 && Array.prototype.every.call(cards, function (c) {
      return c.classList.contains("flipped");
    });
    const pages = Math.max(1, Math.ceil(packResults.length / REWARD_PAGE_SIZE));
    const isLastPage = rewardPage >= pages - 1;
    const btn = $("rewardRevealAll");
    if (!btn) return;
    const label = btn.querySelector("span");
    if (!pageDone) {
      btn.classList.remove("is-done");
      label.textContent = "SKIP \u00b7 REVEAL ALL";
    } else if (!isLastPage) {
      btn.classList.remove("is-done");
      label.textContent = "NEXT 10 CARDS \u203A";
    } else {
      btn.classList.add("is-done");
      label.textContent = "AWESOME!";
    }
  }

  function showNextHighTier() {
    if (!$("rewardModal").classList.contains("show")) {
      rewardHighQueue = [];
      rewardHighOpen = false;
      return;
    }
    if (!rewardHighQueue.length) { rewardHighOpen = false; return; }
    const item = rewardHighQueue.shift();
    const card = item.card;
    rewardHighOpen = true;
    $("highTierCard").innerHTML =
      '<span class="col-card rarity-' + card.rarity + genClassOf(card) + plateClassOf(card) + '">' + colCardHtml(card, false) + "</span>" +
      (item.isNew ? '<span class="new-tag high-new' + (hasCornerBow(card) ? " is-left-of-bow" : "") + '">NEW</span>' : "");
    $("highTierCard").setAttribute("aria-label", card.name + " " + card.rarity + " card");
    $("highTierModal").classList.add("show");
  }

  function closeHighTier() {
    $("highTierModal").classList.remove("show");
    rewardHighOpen = false;
    if (rewardHighQueue.length && $("rewardModal").classList.contains("show")) {
      setTimeout(showNextHighTier, 180);
    }
  }

  function resetRewardOverlays() {
    clearPackStage();
    if (rewardHighTimer) { clearTimeout(rewardHighTimer); rewardHighTimer = null; }
    rewardHighQueue = [];
    rewardHighOpen = false;
    $("highTierModal").classList.remove("show");
    // Fire any chained next batch after the caller has finished dismissing this
    // modal (the close paths remove `show` synchronously right after this call).
    const cb = rewardOnClose;
    rewardOnClose = null;
    if (cb) setTimeout(cb, 260);
  }

  /* ---------- profile: name, oshi and lifetime stats ---------- */

  function playerName() {
    const name = String(KLP48.Save.data.profile.name || "").trim();
    return name || "KLP48 FAN";
  }

  function oshiCard() {
    const oshi = KLP48.Save.data.profile.oshi;
    if (!oshi) return null;
    return KLP48.Cards.POOL.find(function (c) { return c.name === oshi && c.rarity === "SSR"; }) || null;
  }

  // The roster is fixed, so the picker is painted once and only its selected
  // state changes when the player picks someone else.
  function renderOshiPicker() {
    const current = KLP48.Save.data.profile.oshi;
    $("oshiPicker").innerHTML = KLP48.MEMBERS.map(function (member) {
      const on = member === current;
      return (
        '<button class="oshi-chip' + (on ? " selected" : "") + '" type="button" data-oshi="' + escapeHtml(member) + '" aria-pressed="' + on + '">' +
          '<span class="oshi-dot">' + escapeHtml(member.slice(0, 1)) + "</span>" +
          "<b>" + escapeHtml(member) + "</b>" +
        "</button>"
      );
    }).join("");
  }

  let oshiPickerOpen = false;

  function renderProfile() {
    const data = KLP48.Save.data;
    const name = playerName();
    const input = $("profileName");
    if (input && document.activeElement !== input) input.value = name;

    const lv = fanLevel();
    $("profileLevel").textContent = "LV " + lv.level;
    $("profileLevelBar").style.width = lv.pct + "%";
    $("profileXp").textContent = lv.pct + "% TO LEVEL " + (lv.level + 1);

    const card = oshiCard();
    const avatar = $("profileAvatar");
    const portrait = $("profilePortrait");
    const art = $("profilePortraitArt");
    const empty = $("profilePortraitEmpty");
    const badge = $("profilePortraitBadge");
    if (card) {
      portrait.classList.remove("is-empty");
      art.style.backgroundImage = "url(" + card.art + ")";
      empty.hidden = true;
      const rarity = KLP48.Cards.RARITIES[card.rarity] || { stars: 4 };
      badge.hidden = false;
      badge.innerHTML = card.rarity + " <span>" + "\u2605".repeat(rarity.stars) + "</span>";
      $("profilePortraitName").textContent = card.name.toUpperCase();
      $("profilePortraitMeta").textContent = (card.category || "KERANA KU SUKA").toUpperCase();
      const idx = KLP48.MEMBERS.indexOf(card.name);
      $("oshiIndex").textContent = (idx >= 0 ? String(idx + 1).padStart(2, "0") + " / " : "") + "MY OSHI";
      $("oshiName").textContent = card.name.toUpperCase();
      $("oshiMeta").textContent = "SSR \u00b7 " + shortGen(card.gen) + " \u00b7 " + card.appeal + " APPEAL";
      $("oshiFlavor").textContent = '"' + card.flavor + '"';
      avatar.classList.add("has-photo");
      avatar.style.backgroundImage = "url(" + card.art + ")";
      avatar.textContent = "";
    } else {
      portrait.classList.add("is-empty");
      art.style.backgroundImage = "";
      empty.hidden = false;
      badge.hidden = true;
      $("profilePortraitName").textContent = "NO OSHI YET";
      $("profilePortraitMeta").textContent = "KERANA KU SUKA";
      $("oshiIndex").textContent = "MY OSHI";
      $("oshiName").textContent = "NO OSHI YET";
      $("oshiMeta").textContent = "PICK THE MEMBER YOU CHEER FOR";
      $("oshiFlavor").textContent = "Pick the member you cheer for from the roster below.";
      avatar.classList.remove("has-photo");
      avatar.style.backgroundImage = "";
      avatar.textContent = name.slice(0, 1).toUpperCase() || "K";
    }
    $("oshiClearBtn").hidden = !card;
    const wrap = $("oshiPickerWrap");
    if (wrap) wrap.hidden = !oshiPickerOpen;
    const changeBtn = $("oshiChangeBtn");
    if (changeBtn) changeBtn.setAttribute("aria-expanded", oshiPickerOpen ? "true" : "false");

    $("oshiPicker").querySelectorAll(".oshi-chip").forEach(function (chip) {
      const on = chip.dataset.oshi === (data.profile.oshi || "");
      chip.classList.toggle("selected", on);
      chip.setAttribute("aria-pressed", on ? "true" : "false");
    });

    $("profilePlays").textContent = data.stats.totalPlays;
    $("profileBest").textContent = topBestScore().toLocaleString();
    $("profileCards").textContent = ownedCardCount() + "/" + KLP48.Cards.POOL.length;
    $("profilePoints").textContent = data.points.toLocaleString();
    $("profileDiamonds").textContent = KLP48.Save.diamonds().toLocaleString();
    const profileGems = $("profileGems");
    if (profileGems) profileGems.textContent = KLP48.Save.gems().toLocaleString();
    $("profileStreak").textContent = data.daily.streak;
  }

  function setOshi(member) {
    KLP48.Save.data.profile.oshi = member && KLP48.MEMBERS.indexOf(member) >= 0 ? member : null;
    KLP48.Save.save();
    renderProfile();
    paintHero();
  }

  function setPlayerName(value) {
    const clean = String(value || "").replace(/\s+/g, " ").slice(0, 16);
    KLP48.Save.data.profile.name = clean;
    KLP48.Save.save();
    const avatar = $("profileAvatar");
    if (avatar && !avatar.classList.contains("has-photo")) {
      avatar.textContent = (clean.trim() || "K").slice(0, 1).toUpperCase();
    }
  }

  // Leaving the field tidies the name: no outer spaces, no empty handle.
  function commitPlayerName(value) {
    const clean = String(value || "").replace(/\s+/g, " ").trim().slice(0, 16) || "KLP48 FAN";
    setPlayerName(clean);
    $("profileName").value = clean;
  }

  /* ---------- options ---------- */

  let calibrationReturn = "menu";

  function renderCalibration() {
    // The test uses the current song's real cover, metadata and chart excerpt.
    const song = currentSong() || (KLP48.SONGS && KLP48.SONGS[0]);
    if (song) {
      const bg = $("calibBg");
      if (bg) bg.style.backgroundImage = "url(" + song.cover + ")";
      const songEl = $("calibSong");
      if (songEl) songEl.textContent = song.title.toUpperCase();
      const bpmEl = $("calibBpm");
      if (bpmEl) bpmEl.textContent = song.bpm + " BPM";
    }
    startCalibRun();
  }

  function openCalibration() {
    if (currentScreen !== "calibration") calibrationReturn = currentScreen;
    $("optionModal").classList.remove("show");
    showScreen("calibration");
  }

  function openOptions() {
    const s = KLP48.Save.data.settings;
    $("noteSpeed").value = s.noteSpeed;
    $("noteSpeedValue").textContent = s.noteSpeed;
    $("vibrationToggle").checked = !!s.vibration;
    syncVibrationOption();
    $("audioOffset").value = s.audioOffset || 0;
    $("audioOffsetValue").textContent = (s.audioOffset || 0) > 0 ? "+" + (s.audioOffset || 0) : (s.audioOffset || 0);
    paintRange($("noteSpeed"));
    paintRange($("audioOffset"));
    ["bgmVolume", "touchVolume"].forEach(function (id) {
      const raw = Number(s[id]);
      const v = isFinite(raw) ? Math.max(0, Math.min(100, Math.round(raw))) : 100;
      $(id).value = v;
      $(id + "Value").textContent = v;
      paintRange($(id));
    });
    $("saveStatus").textContent = "";
    setOptionTab("sound");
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
      a.download = "bintang-ritma-klp48-progress-" + date + ".json";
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
        renderMissions();
        applyAudioVolumes();
      };
      reader.onerror = function () {
        setSaveStatus("Import failed: the file could not be read.", true);
      };
      reader.readAsText(file);
    });
  }

  /* ---------- touch calibration: a 20-second gameplay excerpt ---------- */
  // The test plays the first twenty seconds of the current song's chart so all
  // six lanes, multi-touch and timing can be checked on a real run.
  const CALIB_LANES = ["S", "D", "F", "J", "K", "L"];
  const CALIB_RUN_MS = 20000;
  const CALIB_APPROACH = 1800;
  const CALIB_PERFECT = 55;
  const CALIB_GREAT = 110;
  const CALIB_GOOD = 175;
  const CALIB_MISS = 230;
  let calibRun = null;
  let calibAudio = null;
  let calibJudgeTimer = 0;

  // The road is a plane tilted away from the player, so its plane height and
  // camera distance follow from the free stage area (same ratios as the
  // gameplay stage: far edge at 40% of the near edge, 52deg tilt).
  const CALIB_ROAD_S = 0.4;
  const CALIB_ROAD_COS = 0.6157;
  const CALIB_ROAD_TAN = 1.2799;

  function sizeCalibRoad() {
    const stage = document.querySelector(".calib-lanes");
    if (!stage) return;
    const p = stage.clientHeight;
    if (p < 40) return;
    stage.style.setProperty("--calib-h", Math.round(p / (CALIB_ROAD_S * CALIB_ROAD_COS)) + "px");
    stage.style.setProperty("--calib-d", Math.round(p * CALIB_ROAD_TAN / (1 - CALIB_ROAD_S)) + "px");
  }

  function calibPad(lane) {
    return document.querySelector('#calibGrid [data-calib="' + lane + '"]');
  }

  function calibStatus(text, ok) {
    const el = $("calibReadout");
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("ok", !!ok);
  }

  function calibShowMs(text) {
    const el = $("calibMs");
    if (el) el.textContent = text;
  }

  // The top bar is the run's progress, not a decoration.
  function calibProgress(pct) {
    const meter = $("calibMeter");
    if (!meter) return;
    meter.style.width = (Math.max(0, Math.min(1, pct)) * 100) + "%";
  }

  function flashCalibJudge(text, ok) {
    const el = $("calibJudge");
    if (!el) return;
    if (!text) { el.classList.remove("show"); return; }
    el.textContent = text;
    el.classList.toggle("is-miss", !ok);
    el.classList.add("show");
    clearTimeout(calibJudgeTimer);
    calibJudgeTimer = setTimeout(function () { el.classList.remove("show"); }, 420);
  }

  // First twenty seconds of the song's chart. The lanes follow a serpentine
  // walk across all six pads so the short run exercises every touch lane while
  // keeping the song's real rhythm.
  function calibExcerpt(song) {
    if (!song) return [];
    const diffs = song.difficulties || [];
    const order = diffs.indexOf("normal") >= 0 ? ["normal", "easy"] : diffs.slice(0, 2);
    let chart = null;
    for (let i = 0; i < order.length && !chart; i++) chart = KLP48.getChart(song.id, order[i]);
    if (!chart || !chart.notes || !chart.notes.length) return [];
    let cursor = 0;
    let dir = 1;
    return chart.notes
      .filter(function (n) { return n.time >= 0 && n.time * 1000 <= CALIB_RUN_MS - 700; })
      .map(function (n) {
        const lane = cursor;
        cursor += dir;
        if (cursor > CALIB_LANES.length - 1) { cursor = CALIB_LANES.length - 2; dir = -1; }
        else if (cursor < 0) { cursor = 1; dir = 1; }
        return { t: Math.round(n.time * 1000), lane: lane, el: null, done: false };
      });
  }

  function calibStartAudio(song) {
    calibStopAudio();
    if (!song || !song.audio) return;
    try {
      calibAudio = new Audio(song.audio);
      calibAudio.volume = 0.55;
      const played = calibAudio.play();
      if (played && played.catch) played.catch(function () {});
    } catch (err) {
      calibAudio = null;
    }
  }

  function calibStopAudio() {
    if (!calibAudio) return;
    try {
      calibAudio.pause();
      calibAudio.currentTime = 0;
    } catch (err) { /* audio may already be released */ }
    calibAudio = null;
  }

  function calibHit(lane) {
    const pad = calibPad(lane);
    if (!pad) return;
    const hits = (Number(pad.dataset.hits) || 0) + 1;
    pad.dataset.hits = String(hits);
    const count = pad.querySelector("em");
    if (count) count.textContent = String(hits);
    pad.classList.add("tested");
  }

  function resetCalib() {
    document.querySelectorAll("#calibGrid .calib-pad").forEach(function (pad) {
      pad.dataset.hits = "0";
      const count = pad.querySelector("em");
      if (count) count.textContent = "0";
      pad.classList.remove("tested", "pressed");
    });
    const layer = $("calibNotes");
    if (layer) layer.innerHTML = "";
    calibShowMs("0 ms");
    calibProgress(0);
    flashCalibJudge("");
  }

  function stopCalibRun() {
    if (calibRun) {
      calibRun.active = false;
      if (calibRun.raf) cancelAnimationFrame(calibRun.raf);
    }
    calibRun = null;
    calibStopAudio();
    const layer = $("calibNotes");
    if (layer) layer.innerHTML = "";
  }

  function startCalibRun() {
    stopCalibRun();
    resetCalib();
    const song = currentSong() || (KLP48.SONGS && KLP48.SONGS[0]);
    const notes = calibExcerpt(song);
    const layer = $("calibNotes");
    sizeCalibRoad();
    if (!notes.length) {
      calibStatus("NO CHART FOR THIS SONG", false);
      return;
    }
    calibRun = {
      active: true,
      notes: notes,
      hits: 0,
      offsetSum: 0,
      t0: 0,
      raf: 0
    };
    calibStatus("20 SECOND RUN \u00b7 " + notes.length + " NOTES", false);
    calibShowMs("0 ms");
    const btn = $("calibStartBtn");
    if (btn) btn.textContent = "RESTART 20s RUN";
    calibStartAudio(song);
    calibRun.t0 = performance.now();
    calibRun.raf = requestAnimationFrame(calibFrame);
    if (layer) layer.innerHTML = "";
  }

  function calibMissNote(note) {
    note.done = true;
    if (!note.el) return;
    const el = note.el;
    note.el = null;
    el.classList.add("missed");
    setTimeout(function () { el.remove(); }, 220);
  }

  function calibFrame(now) {
    const run = calibRun;
    if (!run || !run.active) return;
    const elapsed = now - run.t0;
    const layer = $("calibNotes");
    if (!layer) return;
    run.notes.forEach(function (note) {
      if (note.done) return;
      const until = note.t - elapsed;
      if (!note.el && until <= CALIB_APPROACH && until >= -CALIB_MISS) {
        const el = document.createElement("b");
        el.className = "calib-note";
        el.dataset.lane = String(note.lane);
        el.style.left = ((note.lane + 0.5) / CALIB_LANES.length * 100) + "%";
        note.el = el;
        layer.appendChild(el);
      }
      if (note.el) {
        const pct = Math.max(0, Math.min(1.13, 1 - until / CALIB_APPROACH));
        note.el.style.top = (pct * 100) + "%";
      }
      if (until < -CALIB_MISS) calibMissNote(note);
    });
    calibProgress(Math.min(1, elapsed / CALIB_RUN_MS));
    if (elapsed >= CALIB_RUN_MS) {
      finishCalibRun();
      return;
    }
    run.raf = requestAnimationFrame(calibFrame);
  }

  function judgeCalibLane(lane) {
    const run = calibRun;
    if (!run || !run.active) return;
    const now = performance.now() - run.t0;
    let best = null;
    let bestAbs = Infinity;
    run.notes.forEach(function (note) {
      if (note.done || note.lane !== lane) return;
      const d = Math.abs(now - note.t);
      if (d < bestAbs) { bestAbs = d; best = note; }
    });
    if (!best || bestAbs > CALIB_GOOD) {
      flashCalibJudge("MISS", false);
      calibStatus("MISS \u00b7 LANE " + CALIB_LANES[lane], false);
      haptic(30);
      return;
    }
    const offset = Math.round(now - best.t);
    best.done = true;
    if (best.el) { best.el.remove(); best.el = null; }
    run.hits++;
    run.offsetSum += offset;
    calibHit(lane);
    haptic(12);
    const label = bestAbs <= CALIB_PERFECT ? "PERFECT" : bestAbs <= CALIB_GREAT ? "GREAT" : "GOOD";
    const signed = (offset > 0 ? "+" : "") + offset;
    flashCalibJudge(label, true);
    calibStatus(label + " \u00b7 LANE " + CALIB_LANES[lane] + " \u00b7 " + signed + " MS", true);
    calibShowMs(signed + " ms");
  }

  function finishCalibRun() {
    const run = calibRun;
    if (!run) return;
    run.active = false;
    if (run.raf) cancelAnimationFrame(run.raf);
    calibStopAudio();
    const layer = $("calibNotes");
    if (layer) layer.innerHTML = "";
    calibProgress(1);
    const total = run.notes.length;
    const avg = run.hits ? Math.round(run.offsetSum / run.hits) : 0;
    calibStatus("RUN COMPLETE \u00b7 " + run.hits + "/" + total + " HITS", true);
    calibShowMs(run.hits ? "AVG " + (avg > 0 ? "+" : "") + avg + " ms" : "NO HITS");
    flashCalibJudge("DONE", true);
    const btn = $("calibStartBtn");
    if (btn) btn.textContent = "RUN AGAIN";
  }

  function bindCalibration() {
    const grid = $("calibGrid");
    if (!grid) return;
    grid.querySelectorAll(".calib-pad").forEach(function (pad) {
      const lane = Number(pad.dataset.calib);
      pad.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        pad.classList.add("pressed");
        judgeCalibLane(lane);
      });
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
        pad.addEventListener(ev, function (e) {
          pad.classList.remove("pressed");
        });
      });
    });
    $("calibStartBtn").addEventListener("click", startCalibRun);
    window.addEventListener("resize", function () {
      if (currentScreen === "calibration") sizeCalibRoad();
      if (currentScreen === "favorite") layoutFavoriteGrid();
    });
    document.addEventListener("keydown", function (e) {
      if (currentScreen !== "calibration") return;
      if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      const lane = ["s", "d", "f", "j", "k", "l"].indexOf(e.key.toLowerCase());
      if (lane < 0 || e.repeat) return;
      e.preventDefault();
      const pad = calibPad(lane);
      if (pad) {
        pad.classList.add("pressed");
        setTimeout(function () { pad.classList.remove("pressed"); }, 120);
      }
      judgeCalibLane(lane);
    });
    resetCalib();
  }

  function setOptionTab(tab) {
    const tabs = document.querySelectorAll("#optionTabs .option-tab");
    if (!tabs.length) return;
    let found = false;
    tabs.forEach(function (btn) {
      const on = btn.getAttribute("data-tab") === tab;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", on ? "true" : "false");
      if (on) found = true;
    });
    document.querySelectorAll(".option-modal .option-card").forEach(function (card) {
      card.classList.toggle("is-active", found && card.getAttribute("data-tab") === tab);
    });
    const grid = document.querySelector(".option-modal .option-grid");
    if (grid) grid.scrollTop = 0;
  }

  function bindOptions() {
    bindCalibration();
    document.querySelectorAll("#optionTabs .option-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setOptionTab(this.getAttribute("data-tab"));
      });
    });
    $("noteSpeed").addEventListener("input", function () {
      KLP48.Save.data.settings.noteSpeed = Number(this.value);
      $("noteSpeedValue").textContent = this.value;
      paintRange(this);
      KLP48.Save.save();
    });
    $("vibrationToggle").addEventListener("change", function () {
      KLP48.Save.data.settings.vibration = this.checked;
      KLP48.Save.save();
      if (this.checked) haptic(40);
    });
    $("audioOffset").addEventListener("input", function () {
      const v = Number(this.value);
      KLP48.Save.data.settings.audioOffset = v;
      $("audioOffsetValue").textContent = v > 0 ? "+" + v : v;
      paintRange(this);
      KLP48.Save.save();
    });
    ["bgmVolume", "touchVolume"].forEach(function (id) {
      $(id).addEventListener("input", function () {
        const v = Number(this.value);
        KLP48.Save.data.settings[id] = v;
        $(id + "Value").textContent = v;
        paintRange(this);
        KLP48.Save.save();
        applyAudioVolumes();
        playVolumePreview(id === "bgmVolume" ? "bgm" : "touch");
      });
    });
    $("optionFullscreenBtn").addEventListener("click", toggleFullscreen);
  }

  /* coral fill up to the thumb, so the track matches the lobby accents */
  function paintRange(el) {
    if (!el) return;
    const min = Number(el.min) || 0;
    const max = Number(el.max) || 100;
    const pct = max > min ? ((Number(el.value) - min) / (max - min)) * 100 : 0;
    el.style.setProperty("--pct", pct + "%");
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

  // Portrait gate: go fullscreen and, where the browser allows it, lock the
  // screen to landscape. iOS has no page fullscreen, so we just nudge the
  // player to rotate the device instead.
  function enterLandscapeMode() {
    const el = document.documentElement;
    const canFullscreen = !!(el.requestFullscreen || el.webkitRequestFullscreen);
    if (!document.fullscreenElement) {
      if (el.requestFullscreen) el.requestFullscreen().catch(function () {});
      else if (el.webkitRequestFullscreen) { try { el.webkitRequestFullscreen(); } catch (err) { /* ignore */ } }
    }
    try {
      if (screen.orientation && screen.orientation.lock) screen.orientation.lock("landscape").catch(function () {});
    } catch (err) { /* orientation lock is optional */ }
    if (!canFullscreen) $("rotateGateBtn").textContent = "NOW ROTATE YOUR DEVICE";
  }

  /* ---------- opening film + start card ---------- */

  // 15-second launch sequence cut from the KLP48 MV. It sits over the album
  // art, waits for the portrait gate to close, then settles onto the title
  // card with START. If nobody presses START it holds the card for a moment
  // and replays the film, looping until START is pressed (or SKIP / Escape
  // stop the loop on the card). ?intro=0 (or reduced motion) opens straight
  // on the card with the film skipped.
  const INTRO_MS = 15000;
  const INTRO_HOLD_MS = 7000;

  function initIntro() {
    const film = $("introFilm");
    const video = $("introVideo");
    const audio = $("introAudio");
    const startBtn = $("startBtn");
    if (!film) return;
    if (audio) { try { audio.load(); } catch (err) { /* ignore */ } }
    if (video && !video.getAttribute("src")) {
      // Pick the rendition the device can actually decode smoothly. Phones and
      // slow/data-saver connections get the light 720p clip, tablets and
      // laptops 1080p, and only large desktop screens the 2K clip. HEVC is
      // used where supported because it keeps the larger clips lighter.
      const hevc = !!(video.canPlayType &&
        (video.canPlayType('video/mp4; codecs="hvc1"') || video.canPlayType('video/mp4; codecs="hev1"')));
      const conn = navigator.connection || {};
      const slowNet = /(^|-)2g$/.test(conn.effectiveType || "");
      const minSide = Math.min(screen.width || 0, screen.height || 0);
      const coarse = matchMedia("(pointer: coarse)").matches;
      if (conn.saveData || slowNet || (navigator.deviceMemory && navigator.deviceMemory <= 4) || (coarse && minSide <= 600)) {
        video.src = video.dataset.sd;
      } else if (coarse || minSide <= 900) {
        video.src = hevc && video.dataset.hevcHd ? video.dataset.hevcHd : video.dataset.hd;
      } else {
        video.src = hevc && video.dataset.hevcUhd ? video.dataset.hevcUhd : video.dataset.uhd;
      }
    }
    if (video) {
      const markVideoReady = function () {
        if (video.readyState >= 2) film.classList.add("has-video");
      };
      video.addEventListener("loadeddata", markVideoReady);
      video.addEventListener("playing", markVideoReady);
      video.addEventListener("error", function () { film.classList.remove("has-video"); });
      markVideoReady();
    }
    const off = new URLSearchParams(location.search).get("intro") === "0";
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const timers = [];
    let ready = false;
    let leaving = false;
    let looping = true;
    let focused = false;
    let soundRetry = 0;

    function clearTimers() {
      timers.forEach(clearTimeout);
      timers.length = 0;
    }

    // The film's soundtrack plays over the loop. Audible autoplay is attempted
    // right away and retried quietly until the browser allows it (or any
    // interaction unlocks it), then it starts in sync with the video.
    function clearSoundRetry() {
      if (soundRetry) { clearTimeout(soundRetry); soundRetry = 0; }
    }

    function syncPoint() {
      const dur = audio && isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 20;
      return Math.max(0, Math.min((video && video.currentTime) || 0, dur - 0.2));
    }

    function attemptSound(offset) {
      if (!audio || leaving) return;
      clearSoundRetry();
      try {
        audio.muted = false;
        audio.currentTime = offset == null ? syncPoint() : offset;
        const played = audio.play();
        if (played && played.catch) {
          played.catch(function () {
            if (leaving || ready || !looping) return;
            soundRetry = setTimeout(function () { soundRetry = 0; attemptSound(null); }, 500);
          });
        }
      } catch (err) {
        if (!leaving && !ready && looping) {
          soundRetry = setTimeout(function () { soundRetry = 0; attemptSound(null); }, 500);
        }
      }
    }

    function stopSound() {
      if (!audio) return;
      clearSoundRetry();
      try { audio.pause(); audio.currentTime = 0; audio.muted = false; audio.loop = false; } catch (err) { /* ignore */ }
    }

    function startSound() {
      if (!audio || leaving) return;
      attemptSound(0);
    }

    // Any touch on the opening film also unlocks the soundtrack.
    function unlockSound(e) {
      if (!audio || leaving || ready || !looping) return;
      if (e && e.target && e.target.closest && e.target.closest("#introSkip, #startBtn")) return;
      if (!audio.paused) return;
      attemptSound(null);
    }
    document.addEventListener("pointerdown", unlockSound, true);
    document.addEventListener("keydown", unlockSound, true);
    document.addEventListener("touchstart", unlockSound, true);
    document.addEventListener("click", unlockSound, true);

    // End of the film: dissolve the clip to the cover poster and reveal
    // START. With the loop on, hold the card for a beat, then replay.
    function settle(loop, keepSound) {
      if (leaving || ready) return;
      ready = true;
      clearTimers();
      try { video.pause(); } catch (err) { /* ignore */ }
      clearSoundRetry();
      if (!loop && !keepSound) stopSound();
      if (!film.classList.contains("run")) {
        film.classList.add("run");
        void film.offsetWidth;
      }
      film.classList.add("ready");
      if (startBtn && !focused) {
        focused = true;
        startBtn.focus({ preventScroll: true });
      }
      if (loop && looping) {
        // Hold the start card until the soundtrack finishes, so the sound plays
        // from the top of the film to the end of the loop and restarts in sync.
        let hold = INTRO_HOLD_MS;
        if (audio && isFinite(audio.duration) && audio.duration > 0) {
          const trackMs = Math.round(audio.duration * 1000);
          if (trackMs > INTRO_MS) hold = trackMs - INTRO_MS;
        }
        timers.push(setTimeout(function () {
          if (!leaving && looping) replay();
        }, hold));
      }
    }

    function replay() {
      if (leaving || !looping) return;
      ready = false;
      clearTimers();
      if (startBtn && document.activeElement === startBtn) startBtn.blur();
      focused = false;
      film.classList.remove("ready", "run");
      void film.offsetWidth;
      film.classList.add("run");
      try { video.currentTime = 0; video.play().catch(function () {}); } catch (err) { /* ignore */ }
      startSound();
      timers.push(setTimeout(function () { settle(true); }, INTRO_MS));
    }

    // SKIP / Escape / tap: jump to the start card for a beat, then keep the
    // film looping until START is pressed.
    function stopLoop() {
      if (leaving) return;
      clearTimers();
      if (audio) audio.loop = false;
      settle(true, true);
      if (audio && audio.paused) attemptSound(null);
    }

    function leave() {
      if (leaving) return;
      leaving = true;
      clearTimers();
      stopSound();
      film.classList.add("out");
      timers.push(setTimeout(function () {
        film.hidden = true;
        document.body.classList.remove("intro-on");
      }, 600));
      const target = afterStartScreen();
      showScreen(target);
      // BGM is preload="none" so it never competes with the intro on first
      // paint; warm it up now that the player has committed to entering.
      const bgm = $("bgmAudio");
      if (bgm && bgm.load) { try { bgm.load(); } catch (err) { /* ignore */ } }
      // Returning players land straight on the menu: pop the login passport.
      if (target === "menu") scheduleLoginDaily();
    }

    function run() {
      film.hidden = false;
      document.body.classList.add("intro-on");
      if (off || reduced) { settle(false); return; }
      film.classList.add("run");
      try { video.currentTime = 0; video.play().catch(function () {}); } catch (err) { /* ignore */ }
      startSound();
      timers.push(setTimeout(function () { settle(true); }, INTRO_MS));
    }

    // Touching the film (anywhere but SKIP/START) jumps straight to the
    // end card with START; the film stops but its soundtrack plays on.
    film.addEventListener("pointerdown", function (e) {
      if (leaving || ready || !looping || film.hidden) return;
      if (e.target && e.target.closest && e.target.closest("#introSkip, #startBtn")) return;
      stopLoop();
    });
    $("introSkip").addEventListener("click", stopLoop);
    if (startBtn) startBtn.addEventListener("click", leave);
    document.addEventListener("keydown", function (e) {
      if (leaving) return;
      if (e.key === "Escape" && (looping || !ready)) { e.preventDefault(); stopLoop(); }
    });

    const gate = $("rotateGate");
    const gateOpen = function () {
      return gate && getComputedStyle(gate).display !== "none";
    };
    if (gateOpen()) {
      const wait = setInterval(function () {
        if (!gateOpen()) { clearInterval(wait); run(); }
      }, 250);
    } else {
      run();
    }
  }

  /* ---------- wiring ---------- */

  // Slider feedback: one short tick scaled by whichever volume is being moved
  // so BGM and SOUND EFFECT can be auditioned while dragging.
  let volumePreviewAt = 0;
  function playVolumePreview(key) {
    const el = $("volumePreviewAudio");
    if (!el) return;
    const now = Date.now();
    if (now - volumePreviewAt < 50) return;
    volumePreviewAt = now;
    unlockAppAudio();
    if (playSfx("volumePreviewAudio", key, key === "bgm" ? 0.5 : 1)) return;
    routeAudio("volumePreviewAudio");
    applyOneVolume("volumePreviewAudio", key, key === "bgm" ? 0.5 : 1);
    try {
      el.currentTime = 0;
      const played = el.play();
      if (played && played.catch) played.catch(function () {});
    } catch (err) { /* ignore */ }
  }

  // One short click sound shared by every button and card-style control,
  // including the intro SKIP button and modal close buttons.
  function bindUiClickSound() {
    const audio = $("uiClickAudio");
    if (!audio) return;
    document.addEventListener("click", function (e) {
      const target = e.target;
      if (!target || !target.closest) return;
      const el = target.closest('button, [role="button"], .song-row, .flip-card, .col-card');
      if (!el || el.disabled || el.getAttribute("aria-disabled") === "true") return;
      // Reveal-grid cards use the card-reveal flourish instead of the click SFX.
      if (el.closest(".flip-card")) return;
      // Keep the click SFX silent while a pack is ripping open; the rip and the
      // reveal flourish carry the audio there instead.
      const ripModal = document.querySelector(".pack-modal");
      if (ripModal && (ripModal.classList.contains("is-opening") || ripModal.classList.contains("is-burst"))) return;
      unlockAppAudio();
      if (playSfx("uiClickAudio", "touch", 1)) return;
      try {
        audio.currentTime = 0;
        const played = audio.play();
        if (played && played.catch) played.catch(function () {});
      } catch (err) { /* ignore */ }
    }, true);
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindUiClickSound();
    KLP48.Save.load();
    // Snapshot today's mission counters before the first play of the day.
    KLP48.Save.missionsEnsureDay();
    KLP48.Game.init();
    bindOptions();
    bindSaveData();
    $("favGens").addEventListener("click", function (e) {
      const tab = e.target.closest(".fav-gen");
      if (tab) selectFavoriteGen(tab.dataset.gen);
    });
    $("favGrid").addEventListener("click", function (e) {
      const card = e.target.closest(".fav-card");
      if (card) selectFavorite(card.dataset.member);
    });
    $("favOkBtn").addEventListener("click", confirmFavorite);
    $("nickForm").addEventListener("submit", function (e) {
      e.preventDefault();
      submitNickname();
    });
    $("nickInput").addEventListener("input", paintNickname);

    $("songSearch").addEventListener("input", renderLibrary);
    $("songSort").addEventListener("change", renderLibrary);
    $("playSongBtn").addEventListener("click", openStagePrep);
    $("goalsBtn").addEventListener("click", openGoals);
    $("prepBackBtn").addEventListener("click", function () { showScreen("library"); });
    $("prepMenuBtn").addEventListener("click", openOptions);
    $("prepPlayerChip").addEventListener("click", openProfile);
    $("prepGoalsBtn").addEventListener("click", openGoals);
    $("prepStartBtn").addEventListener("click", startLive);
    $("prepDiffBtn").addEventListener("click", function () {
      const song = currentSong();
      if (!song || song.difficulties.length < 2) return;
      const i = song.difficulties.indexOf(selectedDifficulty);
      setPrepDifficulty(song.difficulties[(i + 1) % song.difficulties.length]);
    });
    $("prepDiffDots").addEventListener("click", function (e) {
      const dot = e.target.closest("[data-diff]");
      if (dot) setPrepDifficulty(dot.dataset.diff);
    });
    $("prepUnitPrev").addEventListener("click", function () { setPrepUnit(prepUnitIndex() - 1); });
    $("prepUnitNext").addEventListener("click", function () { setPrepUnit(prepUnitIndex() + 1); });
    $("prepUnitPips").addEventListener("click", function (e) {
      const pip = e.target.closest("[data-unit]");
      if (pip) setPrepUnit(parseInt(pip.dataset.unit, 10));
    });
    $("openCalibBtn").addEventListener("click", openCalibration);
    $("calibBackBtn").addEventListener("click", function () {
      showScreen(calibrationReturn || "menu");
    });
    $("prepUnitSlots").addEventListener("click", function (e) {
      if (!e.target.closest(".unit-slot")) return;
      cardsTab = "mine";
      showScreen("cards");
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      const opens = Array.prototype.slice.call(document.querySelectorAll(".modal-backdrop.show"));
      // close the top-most layer first: the pack reveal sits above the daily popup
      const open = opens.length ? opens.reduce(function (a, b) {
        const za = parseInt(getComputedStyle(a).zIndex, 10) || 0;
        const zb = parseInt(getComputedStyle(b).zIndex, 10) || 0;
        return zb > za ? b : a;
      }) : null;
      if (!open || open.id === "resultModal") return;
      if (open.id === "highTierModal") closeHighTier();
      else {
        if (open.id === "rewardModal") resetRewardOverlays();
        open.classList.remove("show");
      }
    });

    // song select: arrows walk the list and the difficulty tabs, Enter starts the live
    document.addEventListener("keydown", function (e) {
      if (currentScreen !== "library" || document.querySelector(".modal-backdrop.show")) return;
      const target = e.target;
      const tag = target && target.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowDown") { e.preventDefault(); moveSelection(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); moveSelection(-1); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const song = currentSong();
        if (!song) return;
        const i = song.difficulties.indexOf(selectedDifficulty);
        const next = Math.max(0, Math.min(song.difficulties.length - 1, i + (e.key === "ArrowRight" ? 1 : -1)));
        if (next !== i) { e.preventDefault(); selectDifficulty(song.difficulties[next]); }
      } else if (e.key === "Enter") {
        // focused buttons keep their own click; anything else opens the stage briefing
        if (tag === "BUTTON" && !target.classList.contains("song-row")) return;
        e.preventDefault();
        openStagePrep();
      }
    });

    function goBack() {
      const target = currentScreen === "profile" ? profileReturn : currentScreen === "carddetail" ? cardDetailReturn : BACK_TARGET[currentScreen];
      if (target) showScreen(target);
    }
    $("backBtn").addEventListener("click", goBack);
    $("profileBackBtn").addEventListener("click", goBack);
    $("shopBackBtn").addEventListener("click", goBack);
    $("optionBtn").addEventListener("click", openOptions);
    $("shopMenuBtn").addEventListener("click", openOptions);
    $("profileMenuBtn").addEventListener("click", openOptions);
    $("calibMenuBtn").addEventListener("click", openOptions);
    $("libBackBtn").addEventListener("click", function () { showScreen("menu"); });
    $("libMenuBtn").addEventListener("click", openOptions);

    // The header level badge is the way into the profile; back returns to
    // whatever screen the player opened it from. The library header mirrors it.
    function openProfile() {
      if (currentScreen !== "profile") profileReturn = currentScreen === "game" ? "menu" : currentScreen;
      oshiPickerOpen = !KLP48.Save.data.profile.oshi;
      showScreen("profile");
    }
    $("playerChip").addEventListener("click", openProfile);
    $("libPlayerChip").addEventListener("click", openProfile);
    $("lobbyPlayerChip").addEventListener("click", openProfile);
    $("shopPlayerChip").addEventListener("click", openProfile);
    $("calibPlayerChip").addEventListener("click", openProfile);
    $("profileName").addEventListener("input", function () {
      if (this.value.length > 16) this.value = this.value.slice(0, 16);
      setPlayerName(this.value);
    });
    $("profileName").addEventListener("change", function () { commitPlayerName(this.value); });
    $("profileName").addEventListener("blur", function () { commitPlayerName(this.value); });
    $("profileName").addEventListener("keydown", function (e) {
      if (e.key === "Enter") this.blur();
    });
    $("oshiPicker").addEventListener("click", function (e) {
      const chip = e.target.closest(".oshi-chip");
      if (chip) setOshi(chip.dataset.oshi);
    });
    $("oshiClearBtn").addEventListener("click", function () { setOshi(null); });
    $("oshiChangeBtn").addEventListener("click", function () {
      oshiPickerOpen = !oshiPickerOpen;
      renderProfile();
      if (oshiPickerOpen) {
        const wrap = $("oshiPickerWrap");
        if (wrap && wrap.scrollIntoView) wrap.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    });

    function openShopFree() {
      showShopTab("free");
      showScreen("shop");
    }
    $("tileLibrary").addEventListener("click", function () { showScreen("library"); });
    $("tileDaily").addEventListener("click", function () { openDaily("checkin"); });
    $("tileMissions").addEventListener("click", function () { openDaily("mission"); });
    $("lobbyFreeBtn").addEventListener("click", openMailbox);
    $("mailTabs").addEventListener("click", function (e) {
      const tab = e.target.closest(".mail-tab");
      if (!tab) return;
      mailFilter = tab.dataset.mailTab;
      renderMailbox();
    });
    $("mailList").addEventListener("click", function (e) {
      const claim = e.target.closest("[data-mail-claim]");
      if (claim) { e.stopPropagation(); claimMailboxMessage(claim.dataset.mailClaim); return; }
      if (e.target.closest("[data-mail-daily]")) {
        $("mailboxModal").classList.remove("show");
        openDaily("checkin");
        return;
      }
      const row = e.target.closest("[data-mail-id]");
      if (row) selectMailboxMessage(row.dataset.mailId);
    });
    $("mailList").addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      const row = e.target.closest("[data-mail-id]");
      if (!row || e.target !== row) return;
      e.preventDefault();
      selectMailboxMessage(row.dataset.mailId);
    });
    $("mailDetail").addEventListener("click", function (e) {
      const claim = e.target.closest("[data-mail-claim]");
      if (claim) claimMailboxMessage(claim.dataset.mailClaim);
    });
    $("mailClaimAll").addEventListener("click", claimAllMailbox);
    $("lobbyPromoBtn").addEventListener("click", openShopFree);
    $("lobbyMenuBtn").addEventListener("click", openOptions);
    $("tileCards").addEventListener("click", function () { showScreen("cards"); });
    $("tileGallery").addEventListener("click", function () { showScreen("gallery"); });
    $("tileShop").addEventListener("click", function () { showScreen("shop"); });

    $("galleryBackBtn").addEventListener("click", function () { showScreen("menu"); });
    $("galleryMenuBtn").addEventListener("click", openOptions);
    $("galleryPlayerChip").addEventListener("click", openProfile);
    $("galleryViewBtn").addEventListener("click", function () {
      if (cardViews.gallery.featured) openCardModal(cardViews.gallery.featured, "gallery");
    });
    $("cardsBackBtn").addEventListener("click", function () { showScreen("menu"); });
    $("cardsMenuBtn").addEventListener("click", openOptions);
    $("cardsPlayerChip").addEventListener("click", openProfile);
    $("cardModalStudioBtn").addEventListener("click", function () {
      if (!modalCardId) return;
      if (document.body.dataset.screen !== "cards") showScreen("cards");
      openStudio(modalCardId);
    });
    $("cardDetailBackBtn").addEventListener("click", closeCardDetail);
    $("cardDetailCloseX").addEventListener("click", closeCardDetail);
    $("cardDetailCloseBtn").addEventListener("click", closeCardDetail);
    $("studioCloseBtn").addEventListener("click", function () { cardsTab = "mine"; studioMessage(""); renderCards(); });
    $("studioModeTarget").addEventListener("click", function () { studioMode = "target"; renderStudio(); });
    $("studioModeMaterial").addEventListener("click", function () { studioMode = "material"; renderStudio(); });
    $("studioStrip").addEventListener("click", function (e) {
      const item = e.target.closest(".studio-strip-card");
      if (!item) return;
      if (studioMode === "target") {
        studioTargetId = item.dataset.card;
        studioMaterials = [];
        studioMessage("");
        renderStudio();
      } else {
        toggleStudioMaterial(item.dataset.card);
      }
    });
    $("studioSlots").addEventListener("click", function (e) {
      const filled = e.target.closest("[data-unslot]");
      if (filled) {
        studioMaterials.splice(parseInt(filled.dataset.unslot, 10), 1);
        studioMessage("");
        renderStudio();
        return;
      }
      const empty = e.target.closest("[data-fill]");
      if (empty) {
        const card = studioTarget();
        if (!card || studioMaterials.length >= studioNeeded(card)) return;
        const cand = studioCandidates(card)[0];
        if (!cand) {
          studioMessage("NO UNLOCKED SPARE COPIES IN THIS TIER");
          renderStudio();
          return;
        }
        studioMaterials.push(cand.id);
        studioMessage("");
        renderStudio();
      }
    });
    $("studioTiers").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-tier-card]");
      if (!btn || btn.disabled) return;
      const id = btn.dataset.tierCard;
      if (!id || id === studioTargetId || !(KLP48.Cards.owned(id) > 0)) return;
      studioTargetId = id;
      studioMaterials = [];
      studioMessage("");
      renderStudio();
    });
    $("studioLockBtn").addEventListener("click", function () {
      const card = studioTarget();
      if (!card) return;
      KLP48.Cards.setLocked(card.id, !KLP48.Cards.lockedOf(card.id));
      renderStudio();
    });
    $("studioRecommendBtn").addEventListener("click", recommendStudioMaterials);
    $("studioTryBtn").addEventListener("click", tryStudioPowerUp);
    $("studioEvolveBtn").addEventListener("click", tryStudioEvolve);
    $("cardsUnitPrev").addEventListener("click", function () { setUnitIndex(unitIndex - 1); });
    $("cardsUnitNext").addEventListener("click", function () { setUnitIndex(unitIndex + 1); });
    $("cardsDeckCards").addEventListener("click", function (e) {
      const slot = e.target.closest(".deck-slot");
      if (slot) openUnitPick(parseInt(slot.dataset.slot, 10));
    });
    $("cardsSortBtn").addEventListener("click", function () {
      cardsRosterSort = cardsRosterSort === "high" ? "name" : "high";
      renderCardsRoster();
    });
    $("cardsRoster").addEventListener("click", function (e) {
      const member = e.target.closest(".deck-member");
      if (member && member.dataset.card) openCardModal(member.dataset.card, "cards");
    });
    $("unitPickGrid").addEventListener("click", function (e) {
      const pick = e.target.closest("[data-pick]");
      if (pick) equipUnitCard(pick.dataset.pick);
    });
    $("unitPickRemove").addEventListener("click", removeUnitPick);
    $("unitAutoBtn").addEventListener("click", autoEquipUnit);
    $("unitClearBtn").addEventListener("click", clearUnitDeck);
    $("unitSaveBtn").addEventListener("click", saveUnitDeck);

    $("galleryFilters").querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        cardViews.gallery.filter = chip.dataset.filter;
        renderGallery();
      });
    });
    $("galleryGenFilters").querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        cardViews.gallery.gen = chip.dataset.gen;
        renderGallery();
      });
    });

    $("missionList").addEventListener("click", function (e) {
      const btn = e.target.closest("[data-mission]");
      if (btn) claimMission(btn.dataset.mission);
    });
    $("missionHelpBtn").addEventListener("click", function () {
      const note = $("missionHelpNote");
      const open = !!note && note.hidden;
      if (note) note.hidden = !open;
      this.setAttribute("aria-expanded", open ? "true" : "false");
      renderMissions();
    });
    $("missionClaimAllBtn").addEventListener("click", claimAllMissions);
    document.querySelectorAll("[data-mission-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        missionScope = btn.dataset.missionTab === "weekly" ? "weekly" : "daily";
        renderMissions();
      });
    });

    $("dailyClaimBtn").addEventListener("click", function () {
      const result = KLP48.Cards.claimDaily();
      if (!result.ok) return;
      deliverMailboxMessage({
        kind: "daily",
        title: "DAILY LOGIN \u00b7 DAY " + result.streak,
        body: "Day " + result.streak + " passport stamped: " + result.points.toLocaleString() + " points" +
          (result.gems ? " \u00b7 " + result.gems + " gems" : "") +
          (result.diamonds ? " \u00b7 " + result.diamonds + " diamonds" : "") +
          " and " + result.cards.length + " cards inside.",
        points: result.points,
        cardIds: result.cards.map(function (c) { return c.card.id; }),
        claimed: true
      });
      refreshHeader();
      updateDaily();
      renderMissions();
      openRewardModal(result);
    });

    $("shopFreeBigBtn").addEventListener("click", function () { claimFreeShopPack("kerana"); });
    $("shopFreeGreenBtn").addEventListener("click", function () { claimFreeShopPack("green"); });
    $("shopSingleBtn").addEventListener("click", function () { buyShopPack("single"); });
    $("shopMegaBtn").addEventListener("click", function () { buyShopPack("mega"); });
    $("shopPack5Btn").addEventListener("click", function () { buyShopPack("pack5"); });
    $("shopPack10Btn").addEventListener("click", function () { buyShopPack("pack10"); });
    $("shopPack30Btn").addEventListener("click", function () { buyShopPack("pack30"); });
    $("shopSpecialMegaBtn").addEventListener("click", function () { buyShopPack("mega"); });
    $("dailyKeranaBtn").addEventListener("click", function () { claimFreeShopPack("kerana"); });
    $("dailyPtsBtn").addEventListener("click", function () { claimDailyGift("dailyPtsAt", "pts"); });
    $("dailyDmdBtn").addEventListener("click", function () { claimDailyGift("dailyDmdAt", "dmd"); });
    $("shopFreePtsBtn").addEventListener("click", function () { claimDailyGift("dailyPtsAt", "pts"); });
    $("shopFreeDmdBtn").addEventListener("click", function () { claimDailyGift("dailyDmdAt", "dmd"); });
    $("currencyGoDailyBtn").addEventListener("click", function () { showShopTab("free"); });
    $("shopDropBtn").addEventListener("click", function () { showShopTab("special"); });
    $("shopDiscountBtn").addEventListener("click", function () { showShopTab("special"); });
    $("storeOpenCardsBtn").addEventListener("click", function () { showScreen("cards"); });
    $("storeOpenGalleryBtn").addEventListener("click", function () { showScreen("gallery"); });
    document.querySelectorAll(".shop-tab[data-shop-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () { showShopTab(btn.dataset.shopTab); });
    });
    setInterval(function () {
      updateDaily();
      if ($("dailyModal").classList.contains("show")) $("missionResetIn").textContent = missionResetText();
      if (currentScreen === "menu") paintLobbyFree();
      if (currentScreen === "shop") renderShop();
    }, 1000);

    $("endGameBtn").addEventListener("click", function () {
      if (KLP48.Game.isRunning()) {
        KLP48.Game.pause();
        return;
      }
      KLP48.Game.stop();
      showScreen("library");
    });
    $("pauseResumeBtn").addEventListener("click", function () {
      KLP48.Game.resume();
    });
    $("pauseRestartBtn").addEventListener("click", function () {
      KLP48.Game.retry();
    });
    $("pauseExitBtn").addEventListener("click", function () {
      KLP48.Game.stop();
      showScreen("library");
    });
    $("failRetryBtn").addEventListener("click", function () {
      KLP48.Game.retry();
    });
    $("failExitBtn").addEventListener("click", function () {
      KLP48.Game.stop();
      showScreen("library");
    });
    $("retryButton").addEventListener("click", function () {
      $("resultModal").classList.remove("show");
      document.body.classList.remove("resulting");
      const song = currentSong();
      if (song) KLP48.Game.start(song, selectedDifficulty);
    });
    $("closeResults").addEventListener("click", function () {
      $("resultModal").classList.remove("show");
      document.body.classList.remove("resulting");
      showScreen("library");
    });

    document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
      backdrop.addEventListener("click", function (e) {
        if (e.target !== backdrop || backdrop.id === "resultModal") return;
        if (backdrop.id === "highTierModal") { closeHighTier(); return; }
        if (backdrop.id === "rewardModal") resetRewardOverlays();
        backdrop.classList.remove("show");
      });
    });
    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const modal = btn.closest(".modal-backdrop");
        if (!modal) return;
        if (modal.id === "rewardModal") resetRewardOverlays();
        modal.classList.remove("show");
      });
    });
    $("packArt").addEventListener("click", burstPackStage);
    $("rewardRevealAll").addEventListener("click", function () {
      const cards = $("rewardCards").querySelectorAll(".flip-card");
      const pageDone = cards.length > 0 && Array.prototype.every.call(cards, function (c) {
        return c.classList.contains("flipped");
      });
      const pages = Math.max(1, Math.ceil(packResults.length / REWARD_PAGE_SIZE));
      if (!pageDone) {
        const start = rewardPage * REWARD_PAGE_SIZE;
        Array.prototype.forEach.call(cards, function (el, i) { revealPackCard(el, start + i); });
        updatePackFooter();
        return;
      }
      if (rewardPage < pages - 1) { rewardPage++; renderRewardPage(); return; }
      resetRewardOverlays();
      $("rewardModal").classList.remove("show");
    });
    $("rewardPrev").addEventListener("click", function () {
      if (rewardPage > 0) { rewardPage--; renderRewardPage(); }
    });
    $("rewardNext").addEventListener("click", function () {
      const pages = Math.max(1, Math.ceil(packResults.length / REWARD_PAGE_SIZE));
      if (rewardPage < pages - 1) { rewardPage++; renderRewardPage(); }
    });
    $("highTierOkBtn").addEventListener("click", closeHighTier);

    $("rotateGateBtn").addEventListener("click", enterLandscapeMode);

    applyAudioVolumes();
    refreshHeader();
    renderOshiPicker();
    showScreen("title");
    initIntro();
  });
})();
