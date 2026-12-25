"use strict";
// BINTANG RITMA KLP48 — six-lane rhythm gameplay engine.
// Preserves the v03 playtest behaviour (judgement windows, scoring, combo) but
// is driven by the song registry + static chart data instead of a built-in chart.
window.KLP48 = window.KLP48 || {};

KLP48.Game = (function () {
  const JUDGE = { superPerfect: 0.045, perfect: 0.09, good: 0.19 }; // seconds
  const HOLD_GRACE = 0.1; // early-lift forgiveness at a hold's tail (seconds)
  // Life drained per missed note, and life regained per clean hit. Harder
  // charts punish misses and give less back, so the meter can actually break.
  const MISS_DAMAGE = { easy: 7, normal: 9, hard: 11 };
  const HIT_HEAL = { "SUPER PERFECT": 2.2, "PERFECT": 1.6, "GOOD": 0.7 };
  const LABELS = { SP: "SUPER PERFECT", P: "PERFECT", G: "GOOD", M: "MISS" };
  // Note height in road-plane pixels; keep in step with --note-h in css/style.css
  // so a note is centred on the judgement line exactly when it is judged.
  const NOTE_H = 64;
  // Keyboard columns for the six lanes: S D F J K L.
  const LANE_KEYS = ["s", "d", "f", "j", "k", "l"];
  // Flick notes: a quick directional swipe across the lane scores the note at
  // full timing; a plain tap still counts but is capped to GOOD, and an arrow
  // key on desktop flicks the note that is currently armed.
  const FLICK_DIST = 22; // px of pointer travel that reads as a flick
  const FLICK_ARROWS = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };

  let audio, lanesEl, feedbackEl, feedbackTextEl, feedbackScoreEl;
  let burstTimer = 0;
  // Combo-milestone chime: tiny synthesized arpeggio, created on the first
  // tap/key press so mobile browsers allow it to play.
  let sfx = null;
  let laneEls = [];
  let lanePads = [];
  const activePointers = new Map(); // pointerId -> lane index
  let wakeLock = null;
  let introTimer = 0;
  let outroTimer = 0;
  // Pre-play loader: token invalidates a run that was skipped or stopped, the
  // rAF handle lets stop() cancel the progress sweep.
  let loadToken = 0;
  let loadRaf = 0;
  // Performance watch: if the device cannot hold a steady frame rate we drop
  // the stage MV to the 720p clip and stop decorative motion for the session.
  let lowVideo = false;
  try { lowVideo = localStorage.getItem("klp48.lowvideo") === "1"; } catch (err) { /* storage optional */ }
  let lastVideoSync = 0;
  let coarsePointer = false;
  const PERF_WINDOW_MS = 1500;
  const PERF_MIN_FPS = 48;
  // HUD nodes are looked up once: touching them by id inside the frame loop
  // cost a query per note and per frame, which showed up as jank on phones.
  const dom = {};
  const state = {
    running: false,
    starting: false,
    paused: false,
    raf: 0,
    song: null,
    difficulty: "normal",
    notes: [],
    score: 0,
    combo: 0,
    maxCombo: 0,
    counts: { "SUPER PERFECT": 0, "PERFECT": 0, "GOOD": 0, "MISS": 0 },
    judged: 0,
    accuracyPoints: 0,
    doneCount: 0,
    lastPct: -1,
    lastTimer: "",
    laneH: 0,
    laneW: 0,
    laneRect: null,
    runStart: 0,
    perfLast: 0,
    perfAcc: 0,
    perfFrames: 0,
    perfLong: 0,
    perfDrops: 0,
    endTime: 0,
    clipEnd: 0,
    // Song/difficulty/chart held between the loader and the title card.
    pendingIntro: null,
    // Score bonus fraction (0.41 = +41%) granted by the equipped oshi card.
    cardBonus: 0,
    // Life meter: notes you miss drain it, hits refill it a little. Hitting 0
    // ends the run with a retry prompt instead of a results sheet.
    health: 100,
    // How many fingers/keys are currently down on each lane. A long note latches
    // as soon as its head arrives while the lane is already held.
    laneHeld: []
  };

  function init() {
    audio = document.getElementById("songAudio");
    lanesEl = document.getElementById("lanes");
    feedbackEl = document.getElementById("feedback");
    feedbackTextEl = document.getElementById("feedbackText");
    feedbackScoreEl = document.getElementById("feedbackScore");
    laneEls = [...lanesEl.querySelectorAll(".lane")];
    state.laneHeld = laneEls.map(function () { return 0; });
    ["score", "combo", "maxCombo", "comboWrap", "accuracy", "timer",
     "progressBar", "progressBarSide", "progressText",
     "superPerfect", "perfect", "good", "miss",
     "stageLife", "lifeFill"].forEach(function (id) {
      dom[id] = document.getElementById(id);
    });
    document.querySelectorAll(".lane-buttons [data-lane]").forEach(function (b) {
      lanePads[Number(b.dataset.lane)] = b;
    });
    // the intro and outro are tappable: skip the countdown, or jump to results
    const introBox = document.getElementById("stageIntro");
    if (introBox) introBox.addEventListener("click", function () { beginRun(); });
    const loadBox = document.getElementById("stageLoad");
    if (loadBox) loadBox.addEventListener("click", skipLoading);
    const outroBox = document.getElementById("stageOutro");
    if (outroBox) outroBox.addEventListener("click", function () { showResults(); });
    state.laneH = lanesEl.clientHeight;
    state.laneW = lanesEl.clientWidth;
    state.laneRect = lanesEl.getBoundingClientRect();
    coarsePointer = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    window.addEventListener("resize", function () {
      const h = lanesEl.clientHeight;
      if (h > 0) state.laneH = h;
      const w = lanesEl.clientWidth;
      if (w > 0) state.laneW = w;
      state.laneRect = lanesEl.getBoundingClientRect();
    });

    // Every active touch/mouse press is tracked by pointerId, so a chord on
    // several pads registers each lane, and a pointer that is cancelled or
    // slides off still releases only the lane it was holding.
    function padFor(lane) {
      return lanePads[lane];
    }

    function pressLane(lane, e, onPad) {
      e.preventDefault();
      if (state.paused) return;
      activePointers.set(e.pointerId, lane);
      state.laneHeld[lane]++;
      if (onPad) {
        const b = padFor(lane);
        if (b) b.classList.add("pressed");
      }
      hit(lane, e.clientX, e.clientY);
    }

    // Lifting one pointer only releases its lane when no other finger is still
    // holding that same pad; other lanes held by other fingers keep their hold.
    function liftPointer(pointerId) {
      const lane = activePointers.get(pointerId);
      if (lane === undefined) return;
      activePointers.delete(pointerId);
      state.laneHeld[lane] = Math.max(0, state.laneHeld[lane] - 1);
      // A flick that was pressed but never swiped still counts, capped to GOOD.
      for (const n of state.notes) {
        if (n.type === "flick" && n.armed && !n.done && n.lane === lane) completeFlick(n, false);
      }
      let stillHeld = false;
      activePointers.forEach(function (l) { if (l === lane) stillHeld = true; });
      if (stillHeld) return;
      const b = padFor(lane);
      if (b) b.classList.remove("pressed");
      release(lane);
    }

    // Dragging a held finger across the lanes (or the pads) moves that pointer
    // to the lane under it, which is what lets a sweeping long note be played
    // by sliding left to right (or right to left) instead of lifting off.
    function laneAtX(x) {
      const r = state.laneRect || lanesEl.getBoundingClientRect();
      if (!r.width) return -1;
      const count = laneEls.length || 4;
      const p = (x - r.left) / r.width;
      if (p < -0.12 || p > 1.12) return -1;
      return Math.max(0, Math.min(count - 1, Math.floor(p * count)));
    }
    // On the tilted road the lane under a finger is not a simple horizontal
    // slice of the screen: the lanes narrow with perspective. Hit-test the
    // point so dragging follows the lane actually under the finger.
    function laneAt(x, y) {
      if (typeof y === "number" && document.elementFromPoint) {
        const el = document.elementFromPoint(x, y);
        if (el && el.closest) {
          const pad = el.closest(".lane-buttons [data-lane]");
          if (pad) return Number(pad.dataset.lane);
          const lane = el.closest(".lane");
          if (lane) {
            const i = laneEls.indexOf(lane);
            if (i >= 0) return i;
          }
        }
      }
      return laneAtX(x);
    }
    function movePointer(pointerId, x, y) {
      const lane = activePointers.get(pointerId);
      if (lane === undefined) return;
      // A quick directional drag across an armed flick's lane completes it as a
      // real flick (full timing), even if the finger never leaves the lane.
      for (const n of state.notes) {
        if (n.type === "flick" && n.armed && !n.done && n.lane === lane && n.sx != null) {
          const dx = x - n.sx, dy = y - n.sy;
          if (dx * dx + dy * dy >= FLICK_DIST * FLICK_DIST) completeFlick(n, true);
        }
      }
      const next = laneAt(x, y);
      if (next < 0 || next === lane) return;
      activePointers.set(pointerId, next);
      state.laneHeld[lane] = Math.max(0, state.laneHeld[lane] - 1);
      state.laneHeld[next]++;
      const oldPad = padFor(lane);
      if (oldPad && state.laneHeld[lane] === 0) oldPad.classList.remove("pressed");
      const newPad = padFor(next);
      if (newPad) newPad.classList.add("pressed");
      release(lane);
      // Sliding across the lanes should also play the note on each lane the
      // finger crosses, not just the lane it first touched down on.
      hit(next, x, y);
    }

    laneEls.forEach(function (lane, i) {
      lane.addEventListener("pointerdown", function (e) { pressLane(i, e, false); });
    });
    // One delegated listener on the pad strip: even a tap that lands in the
    // gap between two round pads, or just above them, still resolves to the
    // lane under the finger instead of vanishing into the stage backdrop.
    const padStrip = document.querySelector(".lane-buttons");
    if (padStrip) {
      padStrip.addEventListener("pointerdown", function (e) {
        const btn = e.target && e.target.closest
          ? e.target.closest(".lane-buttons [data-lane]") : null;
        let lane = btn ? Number(btn.dataset.lane) : -1;
        if (lane < 0) {
          const r = padStrip.getBoundingClientRect();
          if (!r.width || !laneEls.length) return;
          const p = (e.clientX - r.left) / r.width;
          lane = Math.max(0, Math.min(laneEls.length - 1, Math.floor(p * laneEls.length)));
        }
        pressLane(lane, e, true);
      });
    }
    // Release is bound to the document so it fires even if the finger left the
    // pad or the browser interrupted the touch (pointercancel on iOS/Android).
    document.addEventListener("pointerup", function (e) { liftPointer(e.pointerId); });
    document.addEventListener("pointercancel", function (e) { liftPointer(e.pointerId); });
    document.addEventListener("pointermove", function (e) {
      if (state.running && !state.paused) movePointer(e.pointerId, e.clientX, e.clientY);
    });
    // A long press must not open the OS context menu or selection menu: that
    // cancels the touch and would break a long note in the middle of a hold.
    document.addEventListener("contextmenu", function (e) {
      if (state.running && e.target && e.target.closest && e.target.closest(".stage")) e.preventDefault();
    });
    // Two thumbs on the pads can read as a pinch on phones, and a quick double
    // tap can read as double-tap zoom: either one crops the stage mid-run, so
    // both gestures are swallowed while a run is live (or counting down).
    function blockStageZoom(e) {
      if (state.running || state.starting) e.preventDefault();
    }
    document.addEventListener("gesturestart", blockStageZoom, { passive: false });
    document.addEventListener("gesturechange", blockStageZoom, { passive: false });
    document.addEventListener("gestureend", blockStageZoom, { passive: false });
    document.addEventListener("dblclick", blockStageZoom, { passive: false });
    document.addEventListener("touchmove", function (e) {
      if ((state.running || state.starting) && e.touches && e.touches.length > 1) e.preventDefault();
    }, { passive: false });
    document.addEventListener("keydown", function (e) {
      if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === "Escape") {
        if (state.running && !state.paused) { e.preventDefault(); pause(); }
        else if (state.paused) { e.preventDefault(); resume(); }
        return;
      }
      // Desktop flick: an arrow key swipes whichever flick note is armed.
      if (e.key in FLICK_ARROWS && state.running && !state.paused) {
        e.preventDefault();
        for (const n of state.notes) {
          if (n.type === "flick" && n.armed && !n.done) { completeFlick(n, true); break; }
        }
        return;
      }
      const i = LANE_KEYS.indexOf(e.key.toLowerCase());
      if (i >= 0 && !e.repeat && state.running && !state.paused) {
        e.preventDefault();
        state.laneHeld[i]++;
        hit(i);
      }
    });
    document.addEventListener("keyup", function (e) {
      if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      const i = LANE_KEYS.indexOf(e.key.toLowerCase());
      if (i >= 0 && !state.paused) {
        state.laneHeld[i] = Math.max(0, state.laneHeld[i] - 1);
        release(i);
        for (const n of state.notes) {
          if (n.type === "flick" && n.armed && !n.done && n.lane === i) completeFlick(n, false);
        }
      }
    });
    // mobile: keep the screen awake while a live is running, and re-acquire
    // the lock if the tab is backgrounded and brought back mid-song
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible" && state.running && !state.paused) requestWakeLock();
    });
    document.addEventListener("pointerdown", ensureAudio, { passive: true });
    document.addEventListener("keydown", ensureAudio);
    window.addEventListener("pagehide", function () { if (state.running) stop(); });
  }

  // Screen Wake Lock (where supported); harmless no-op elsewhere.
  async function requestWakeLock() {
    try {
      if ("wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen");
    } catch (err) { /* screen lock is optional — play continues regardless */ }
  }
  function releaseWakeLock() {
    if (wakeLock) { wakeLock.release().catch(function () {}); wakeLock = null; }
  }

  // Prefer the playback audio session on iOS so effects ignore the mute switch.
  function enablePlaybackSession() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== "playback") {
        navigator.audioSession.type = "playback";
      }
    } catch (err) { /* audio session API is optional */ }
  }

  // Lazily create/resume the Web Audio context from a user gesture.
  function ensureAudio() {
    enablePlaybackSession();
    if (!sfx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try { sfx = new Ctx(); } catch (err) { return null; }
    }
    if (sfx.state === "suspended") {
      const p = sfx.resume();
      if (p && p.catch) p.catch(function () {});
    }
    return sfx;
  }

  // Bright four-note chime when the combo crosses a 30-note milestone.
  function playComboChime() {
    const ctx = ensureAudio();
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime + 0.01;
    const master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
    [523.25, 659.25, 783.99, 1046.5].forEach(function (freq, i) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 3 ? "sine" : "triangle";
      osc.frequency.value = freq;
      const at = t + i * 0.07;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.9, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.36);
      osc.connect(g);
      g.connect(master);
      osc.start(at);
      osc.stop(at + 0.4);
    });
  }

  // Every 30 combo: gold ring burst + floating stamp label + chime.
  function comboMilestone() {
    const combo = state.combo;
    if (combo <= 0 || combo % 30 !== 0) return;
    const burst = document.getElementById("comboBurst");
    const label = document.getElementById("comboBurstText");
    if (burst && label) {
      label.textContent = combo + " COMBO!";
      burst.hidden = false;
      burst.classList.remove("go");
      void burst.offsetWidth; // restart the ring/label animations
      burst.classList.add("go");
      clearTimeout(burstTimer);
      burstTimer = setTimeout(function () {
        burst.hidden = true;
        burst.classList.remove("go");
        burstTimer = 0;
      }, 1000);
    }
    if (dom.comboWrap && dom.comboWrap.animate) {
      dom.comboWrap.animate([
        { transform: "scale(1)" },
        { transform: "scale(1.22)", offset: 0.35 },
        { transform: "scale(1)" }
      ], { duration: 480, easing: "cubic-bezier(.2,.9,.3,1.3)" });
    }
    playComboChime();
  }

  // NOTE SPEED setting: higher = notes fall faster, timing unchanged.
  function travelTime() {
    const speed = KLP48.Save.data.settings.noteSpeed || 5;
    return 2.4 - 0.15 * speed;
  }

  // AUDIO OFFSET setting (ms): shifts the judgement clock to compensate for
  // device audio latency. Positive values judge later, negative earlier.
  function clock() {
    return audio.currentTime + (KLP48.Save.data.settings.audioOffset || 0) / 1000;
  }

  function flashLane(lane) {
    const laneEl = laneEls[lane];
    const btn = lanePads[lane];
    if (laneEl && !coarsePointer) {
      // Restart the brief glow without reading offsetWidth (a forced reflow):
      // the old version reflowed the whole stage on every single hit.
      laneEl.classList.remove("flash");
      requestAnimationFrame(function () { laneEl.classList.add("flash"); });
      clearTimeout(laneEl._flashTimer);
      laneEl._flashTimer = setTimeout(function () { laneEl.classList.remove("flash"); }, 190);
    }
    if (btn) {
      btn.classList.add("pressed");
      setTimeout(function () { btn.classList.remove("pressed"); }, 110);
    }
  }

  function resetState() {
    state.score = state.combo = state.maxCombo = state.judged = state.accuracyPoints = 0;
    state.counts = { "SUPER PERFECT": 0, "PERFECT": 0, "GOOD": 0, "MISS": 0 };
    state.doneCount = 0;
    state.lastPct = -1;
    state.lastTimer = "";
    state.laneHeld = laneEls.map(function () { return 0; });
    state.cardBonus = 0;
    setLife(100);
    setProgress(0);
    feedbackEl.className = "feedback";
    feedbackTextEl.textContent = "";
    if (feedbackScoreEl) feedbackScoreEl.textContent = "";
    render();
  }

  // The gauge across the top of the stage and the HUD bar are the same value.
  function setProgress(pct) {
    dom.progressBar.style.width = pct + "%";
    if (dom.progressBarSide) dom.progressBarSide.style.width = pct + "%";
    dom.progressText.textContent = Math.round(pct) + "%";
  }

  // Life meter: 0-100, drawn as the bar under the song-progress hairline.
  function setLife(value) {
    state.health = Math.max(0, Math.min(100, value));
    if (dom.lifeFill) dom.lifeFill.style.width = state.health + "%";
    const wrap = dom.stageLife;
    if (wrap) {
      wrap.classList.toggle("mid", state.health <= 55 && state.health > 28);
      wrap.classList.toggle("low", state.health <= 28);
      wrap.setAttribute("aria-valuenow", String(Math.round(state.health)));
    }
  }

  function flashLife() {
    const wrap = dom.stageLife;
    if (!wrap || !wrap.animate) return;
    wrap.animate(
      [{ filter: "brightness(1)" }, { filter: "brightness(1.9) saturate(1.4)" }, { filter: "brightness(1)" }],
      { duration: 220, easing: "ease-out" }
    );
  }

  function render() {
    dom.score.textContent = state.score.toLocaleString("en-US");
    dom.combo.textContent = state.combo;
    if (dom.maxCombo) dom.maxCombo.textContent = state.maxCombo;
    if (dom.comboWrap) {
      dom.comboWrap.classList.toggle("on", state.combo >= 4);
      dom.comboWrap.classList.toggle("hot", state.combo >= 30);
    }
    dom.accuracy.textContent =
      (state.judged ? (state.accuracyPoints / state.judged) : 100).toFixed(1) + "%";
    ["SUPER PERFECT", "PERFECT", "GOOD", "MISS"].forEach(function (k) {
      const id = { "SUPER PERFECT": "superPerfect", "PERFECT": "perfect", "GOOD": "good", "MISS": "miss" }[k];
      dom[id].textContent = state.counts[k];
    });
  }

  function vibrate(pattern) {
    if (KLP48.haptic) { KLP48.haptic(pattern); return; }
    if (KLP48.Save.data.settings.vibration && navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (err) { /* unsupported */ }
    }
  }

  function showFeedback(label) {
    feedbackTextEl.textContent = label === LABELS.SP ? "S\u00b7PERFECT" : label;
    if (feedbackScoreEl) feedbackScoreEl.textContent = label === LABELS.M ? "" : String(state.combo);
    feedbackEl.className = "feedback f-" + (label === LABELS.SP ? "SP" : label === LABELS.P ? "P" : label === LABELS.G ? "G" : "M");
    // Web Animations restarts the pop without the sync reflow that reading
    // offsetWidth forced on every judgement.
    if (feedbackEl.animate) {
      feedbackEl.animate([
        { transform: "scale(.72) rotate(-3deg)", opacity: 0 },
        { transform: "scale(1.12) rotate(1deg)", opacity: 1, offset: 0.6 },
        { transform: "scale(1)", opacity: 1 }
      ], { duration: 280, easing: "cubic-bezier(.2,.9,.3,1.4)" });
    } else {
      feedbackEl.classList.remove("pop");
      void feedbackEl.offsetWidth;
      feedbackEl.classList.add("pop");
    }
  }

  // Stage member: chosen deterministically from the song + difficulty so the same
  // chart always stages the same member (no reshuffle). Song select shows the same
  // member before the live starts.
  function stageMember(song, difficulty) {
    const pool = KLP48.Cards.POOL.filter(function (c) { return c.rarity === "SSR"; });
    if (!pool.length) return null;
    let hash = difficulty.length;
    for (const ch of song.id) hash += ch.charCodeAt(0);
    return pool[hash % pool.length];
  }

  // The equipped-card fan shown on stage. The centre card is the player's oshi
  // (or, before one is picked, the member the chart stages); the flanking cards
  // are that same member's R and SR, so the trio always reads as one set.
  function equippedTrio(song, difficulty) {
    const pool = KLP48.Cards.POOL;
    let name = null;
    const save = KLP48.Save && KLP48.Save.data;
    const oshi = save && save.profile ? save.profile.oshi : null;
    if (oshi) name = oshi;
    else {
      const staged = stageMember(song, difficulty);
      name = staged ? staged.name : null;
    }
    if (!name) return null;
    const of = function (rarity) {
      return pool.find(function (c) { return c.name === name && c.rarity === rarity; }) || null;
    };
    return { name: name, R: of("R"), SR: of("SR"), SSR: of("SSR") };
  }

  // Cards saved in the player's active UNIT DECK, strongest first. Empty when
  // no deck has been applied yet, in which case the stage falls back to the
  // oshi's auto trio.
  function activeDeckCards() {
    const save = KLP48.Save && KLP48.Save.data;
    const prof = save && save.profile;
    if (!prof || !Array.isArray(prof.decks)) return [];
    const idx = typeof prof.activeDeck === "number" && prof.activeDeck >= 0 && prof.activeDeck < prof.decks.length ? Math.floor(prof.activeDeck) : 0;
    const ids = Array.isArray(prof.decks[idx]) ? prof.decks[idx] : [];
    return ids.map(function (id) { return KLP48.Cards.get(id); })
      .filter(function (c) { return c && KLP48.Cards.owned(c.id) > 0; })
      .slice(0, 5)
      .sort(function (a, b) { return b.appeal - a.appeal; });
  }

  function updateStageBonus(song, difficulty) {
    const deck = activeDeckCards();
    if (deck.length) {
      state.cardBonus = KLP48.Cards.deckBonusPercent(deck.map(function (c) { return c.id; })) / 100;
      return;
    }
    const trio = equippedTrio(song, difficulty);
    const centre = trio ? (trio.SSR || trio.SR || trio.R) : null;
    // Bonus scales with the equipped card's appeal (SSR 500-599 -> +41%..+51%).
    state.cardBonus = centre ? Math.round(centre.appeal / 10 - 9) / 100 : 0;
  }

  function stageBackdrop(song, difficulty) {
    const bg = document.getElementById("stageBg");
    if (!bg) return;
    // Full-bleed "live stage" visual: the song's cover art, or its MV clip when
    // the song ships one. The staged member still appears on the song-select
    // detail plate (KLP48.Game.stageMember).
    bg.style.backgroundImage = "url(" + song.cover + ")";
    delete bg.dataset.member;
    const useVideo = !!song.video && !song.coverStage;
    bg.classList.toggle("has-video", useVideo);
    bg.classList.toggle("has-photo", !!song.coverStage && !!song.cover);
    const stageEl = document.getElementById("stage");
    if (stageEl) {
      stageEl.classList.toggle("has-video", useVideo);
      stageEl.classList.toggle("theme-heavy", song.id === "heavy-rotation");
      stageEl.classList.toggle("lowfx", lowVideo);
    }

    const vid = document.getElementById("stageVideo");
    if (!vid) return;
    vid.classList.remove("on");
    if (useVideo) {
      if (vid.dataset.song !== song.id) {
        vid.dataset.song = song.id;
        vid.src = KLP48.pickVideo(song, lowVideo);
      }
    } else {
      delete vid.dataset.song;
      vid.removeAttribute("src");
      vid.load();
    }
  }

  // The clip is pre-cut to the playable window, so it simply runs alongside the
  // track; a drift check in the loop keeps picture and music together.
  function startStageVideo() {
    const vid = document.getElementById("stageVideo");
    if (!vid || !state.song || !state.song.video || state.song.coverStage) return;
    lastVideoSync = 0;
    try { vid.currentTime = 0; } catch (err) { /* not seekable yet */ }
    const started = vid.play();
    if (started && started.catch) started.catch(function () { /* autoplay blocked */ });
    vid.classList.add("on");
  }

  function syncStageVideo() {
    const vid = document.getElementById("stageVideo");
    if (!vid || !vid.dataset.song || vid.paused || vid.readyState < 2) return;
    const drift = vid.currentTime - audio.currentTime;
    // Video is only the backdrop: correct large drift, but don't seek every
    // second (each seek stalls the decoder and stutters slower tablets).
    if (Math.abs(drift) > 0.7) {
      const now = performance.now();
      if (now - lastVideoSync > 2000) {
        lastVideoSync = now;
        try { vid.currentTime = Math.max(0, audio.currentTime); } catch (err) { /* ignore */ }
      }
    }
  }

  // Step the stage down when the device keeps missing frames: swap the MV for
  // the 720p clip and mark the stage so decorative motion stops.
  function enableLowMode() {
    if (lowVideo) return;
    lowVideo = true;
    try { localStorage.setItem("klp48.lowvideo", "1"); } catch (err) { /* storage optional */ }
    const stageEl = document.getElementById("stage");
    if (stageEl) stageEl.classList.add("lowfx");
    const vid = document.getElementById("stageVideo");
    if (!vid || !state.song || state.song.coverStage || !state.song.videoSd || vid.dataset.song !== state.song.id) return;
    const at = vid.currentTime || 0;
    vid.addEventListener("loadeddata", function () {
      try {
        const dur = isFinite(vid.duration) ? vid.duration : at;
        vid.currentTime = Math.max(0, Math.min(at, dur));
      } catch (err) { /* ignore */ }
      const started = vid.play();
      if (started && started.catch) started.catch(function () { /* ignore */ });
    }, { once: true });
    vid.src = KLP48.pickVideo(state.song, true);
    vid.load();
  }

  // Pre-play stage: a spotlight veil holds the stage while the track (and the
  // clip, when the song has one) buffers, then hands over to the title card.
  function mediaReady(el, events, ms) {
    return new Promise(function (resolve) {
      if (!el) return resolve();
      let done = false;
      const finish = function () {
        if (done) return;
        done = true;
        clearTimeout(timer);
        events.forEach(function (name) { el.removeEventListener(name, finish); });
        resolve();
      };
      const timer = setTimeout(finish, ms);
      events.forEach(function (name) { el.addEventListener(name, finish); });
    });
  }

  function hideLoading() {
    loadToken++;
    if (loadRaf) { cancelAnimationFrame(loadRaf); loadRaf = 0; }
    const box = document.getElementById("stageLoad");
    if (box) { box.hidden = true; box.removeAttribute("aria-busy"); }
  }

  // Tapping the veil skips straight to the countdown.
  function skipLoading() {
    const box = document.getElementById("stageLoad");
    if (!box || box.hidden) return;
    const pending = state.pendingIntro;
    hideLoading();
    if (pending) showIntro(pending.song, pending.difficulty, pending.chart);
  }

  async function showLoading(song, difficulty, chart) {
    const box = document.getElementById("stageLoad");
    if (!box) { showIntro(song, difficulty, chart); return; }
    const cover = document.getElementById("loadCover");
    cover.src = song.cover;
    cover.alt = song.title + " cover";
    document.getElementById("loadTitle").textContent = song.title.toUpperCase();
    const singleEl = document.getElementById("loadSingle");
    if (singleEl) singleEl.textContent = song.single || song.artist || "";
    const meta = KLP48.DIFFICULTY_META[difficulty];
    const diff = document.getElementById("loadDiff");
    diff.textContent = meta.label;
    diff.style.color = meta.color;
    const diffIndex = Math.max(0, KLP48.DIFFICULTIES.indexOf(difficulty));
    const pips = document.querySelectorAll("#loadDiffPips i");
    pips.forEach(function (pip, i) {
      pip.classList.toggle("is-on", i <= diffIndex);
      pip.style.background = i <= diffIndex ? meta.color : "";
    });
    // Records are read from the local save only; no invented leaderboard data.
    const prof = KLP48.Save.data.profile || {};
    const player = String(prof.name || "").trim() || "KLP48 FAN";
    const oshiCard = prof.oshi && KLP48.Cards && KLP48.Cards.POOL
      ? KLP48.Cards.POOL.find(function (c) { return c.name === prof.oshi && c.rarity === "SSR"; }) ||
        KLP48.Cards.POOL.find(function (c) { return c.name === prof.oshi; })
      : null;
    const bestAvatar = document.getElementById("loadBestAvatar");
    if (bestAvatar) {
      bestAvatar.src = oshiCard ? oshiCard.art : song.cover;
      bestAvatar.alt = oshiCard ? prof.oshi + " card" : song.title + " cover";
    }
    const bestName = document.getElementById("loadBestName");
    if (bestName) bestName.textContent = player.toUpperCase();
    const myName = document.getElementById("loadMyName");
    if (myName) myName.textContent = player.toUpperCase();
    const myAvatar = document.getElementById("loadMyAvatar");
    if (myAvatar) {
      myAvatar.textContent = "";
      if (oshiCard) {
        const img = document.createElement("img");
        img.src = oshiCard.art;
        img.alt = prof.oshi + " card";
        myAvatar.appendChild(img);
      } else {
        myAvatar.textContent = player.slice(0, 1).toUpperCase() || "K";
      }
    }
    let allBest = 0;
    let hasBest = false;
    (song.difficulties || []).forEach(function (d) {
      const e = KLP48.Save.entry(song.id, d);
      if (e && e.score > allBest) {
        allBest = e.score;
        hasBest = true;
      }
    });
    const bestScore = document.getElementById("loadBestScore");
    if (bestScore) bestScore.textContent = hasBest ? allBest.toLocaleString() : "\u2014";
    const mine = KLP48.Save.entry(song.id, difficulty);
    const myScore = document.getElementById("loadMyScore");
    if (myScore) myScore.textContent = mine ? mine.score.toLocaleString() : "\u2014";
    const bar = document.getElementById("loadBar");
    bar.style.width = "6%";
    const loadNow = document.getElementById("loadNow");
    if (loadNow) loadNow.textContent = "NOW LOADING. 6%";
    const progressEl = bar.parentElement;
    if (progressEl) progressEl.setAttribute("aria-valuenow", "6");
    const token = ++loadToken;
    box.hidden = false;
    box.setAttribute("aria-busy", "true");

    // The sweep is cosmetic: it runs to ~94% over roughly five seconds so the
    // stage beat has room to land, then snaps to 100% once media is ready.
    const LOAD_MS = 4600;
    const t0 = performance.now();
    const paint = function () {
      if (token !== loadToken) return;
      const p = Math.min(1, (performance.now() - t0) / (LOAD_MS - 200));
      const pct = 6 + p * 88;
      bar.style.width = pct.toFixed(1) + "%";
      if (loadNow) loadNow.textContent = "NOW LOADING. " + Math.round(pct) + "%";
      if (progressEl) progressEl.setAttribute("aria-valuenow", String(Math.round(pct)));
      loadRaf = requestAnimationFrame(paint);
    };
    loadRaf = requestAnimationFrame(paint);

    const vid = document.getElementById("stageVideo");
    const jobs = [
      new Promise(function (resolve) { setTimeout(resolve, LOAD_MS); }),
      mediaReady(audio, ["canplaythrough", "loadeddata", "error"], LOAD_MS + 400)
    ];
    if (song.video && vid && !song.coverStage) jobs.push(mediaReady(vid, ["loadeddata", "canplay", "error"], LOAD_MS + 400));
    await Promise.all(jobs);

    if (token !== loadToken) return;  // stopped, retried or skipped meanwhile
    loadToken++;
    if (loadRaf) { cancelAnimationFrame(loadRaf); loadRaf = 0; }
    bar.style.width = "100%";
    if (loadNow) loadNow.textContent = "NOW LOADING. 100%";
    if (progressEl) progressEl.setAttribute("aria-valuenow", "100");
    await new Promise(function (resolve) { setTimeout(resolve, 240); });
    if (token + 1 !== loadToken) return;
    hideLoading();
    showIntro(song, difficulty, chart);
  }

  // Title card + countdown shown before the track rolls. The song's clock only
  // starts when the countdown ends, so note timing stays on the chart's clock.
  function showIntro(song, difficulty, chart) {
    const box = document.getElementById("stageIntro");
    if (!box) { beginRun(); return; }
    const cover = document.getElementById("introCover");
    cover.src = song.cover;
    cover.alt = song.title + " cover";
    document.getElementById("introTitle").textContent = song.title.toUpperCase();
    const diffEl = document.getElementById("introDiff");
    diffEl.textContent = KLP48.DIFFICULTY_META[difficulty].label;
    diffEl.style.color = KLP48.DIFFICULTY_META[difficulty].color;

    // The briefing doubles as a deck check: show the cards that will actually
    // play this stage, or the oshi auto trio when no unit deck is applied yet.
    const deck = activeDeckCards();
    let introCards = deck.slice();
    let deckLabel = "EQUIPPED DECK";
    let deckCount = deck.length + " / 5 EQUIPPED";
    if (!introCards.length) {
      const trio = equippedTrio(song, difficulty);
      introCards = [trio && trio.SSR, trio && trio.SR, trio && trio.R].filter(Boolean);
      deckLabel = "OSHI AUTO DECK";
      deckCount = introCards.length + " CARD" + (introCards.length === 1 ? "" : "S");
    }
    const deckLabelEl = document.getElementById("introDeckLabel");
    if (deckLabelEl) deckLabelEl.textContent = deckLabel;
    const deckCountEl = document.getElementById("introDeckCount");
    if (deckCountEl) deckCountEl.textContent = deckCount;
    const grid = document.getElementById("introDeckGrid");
    if (grid) {
      grid.innerHTML = "";
      introCards.forEach(function (card) {
        const cell = document.createElement("div");
        cell.className = "intro-deck-card" + (card.gen === "2nd Generation" ? " is-gen2" : " is-gen1");
        cell.dataset.rarity = card.rarity;
        const img = document.createElement("img");
        img.src = card.art;
        img.alt = card.name + " " + card.rarity;
        const badge = document.createElement("span");
        badge.className = "intro-deck-badge";
        badge.textContent = card.rarity;
        const heart = document.createElement("span");
        heart.className = "intro-deck-heart";
        heart.setAttribute("aria-hidden", "true");
        heart.textContent = "\u2665";
        const name = document.createElement("span");
        name.className = "intro-deck-name";
        name.textContent = card.name.toUpperCase();
        cell.appendChild(img);
        cell.appendChild(badge);
        cell.appendChild(heart);
        cell.appendChild(name);
        grid.appendChild(cell);
      });
      if (!introCards.length) {
        const empty = document.createElement("p");
        empty.className = "intro-deck-empty";
        empty.textContent = "NO CARDS EQUIPPED YET";
        grid.appendChild(empty);
      }
    }

    const count = document.getElementById("introCount");
    count.textContent = "3";
    count.classList.remove("pop");
    box.hidden = false;
    document.body.classList.add("introing");
    let n = 3;
    clearInterval(introTimer);
    introTimer = setInterval(function () {
      n--;
      if (n <= 0) { beginRun(); return; }
      count.textContent = String(n);
      count.classList.remove("pop");
      void count.offsetWidth;  // restart the pop animation each tick
      count.classList.add("pop");
    }, 1000);
  }

  function hideIntro() {
    clearInterval(introTimer);
    introTimer = 0;
    const box = document.getElementById("stageIntro");
    if (box) box.hidden = true;
    document.body.classList.remove("introing");
  }

  async function beginRun() {
    if (!state.starting) return;
    // the loading veil owns the stage until it hands off to the countdown
    const loadBox = document.getElementById("stageLoad");
    if (loadBox && !loadBox.hidden) return;
    state.starting = false;
    hideIntro();
    audio.volume = 1;
    try {
      audio.currentTime = 0;
      await audio.play();
    } catch (err) {
      stop();
      document.getElementById("timer").textContent = "ERROR";
      return;
    }
    state.perfLast = 0;
    state.perfAcc = 0;
    state.perfFrames = 0;
    state.perfLong = 0;
    state.perfDrops = 0;
    state.runStart = performance.now();
    state.running = true;
    state.raf = requestAnimationFrame(loop);
    startStageVideo();
    requestWakeLock();
  }

  // Short clear beat before the results sheet: rank, score, combo.
  function showOutro(rank, accuracy, fullCombo) {
    const box = document.getElementById("stageOutro");
    if (!box) { showResults(); return; }
    document.getElementById("outroEyebrow").textContent = "LIVE COMPLETE";
    const badge = document.getElementById("outroRank");
    badge.className = "rank-badge rank-" + rank;
    badge.textContent = rank;
    const tag = document.createElement("small");
    tag.textContent = "RANK";
    badge.appendChild(tag);
    document.getElementById("outroTitle").textContent = fullCombo ? "FULL COMBO!" : "STAGE CLEAR";
    document.getElementById("outroScore").textContent = state.score.toLocaleString();
    document.getElementById("outroMeta").textContent =
      accuracy.toFixed(1) + "% · MAX COMBO " + state.maxCombo;
    box.hidden = false;
    document.body.classList.add("resulting");
    clearTimeout(outroTimer);
    outroTimer = setTimeout(showResults, 2600);
  }

  function showResults() {
    clearTimeout(outroTimer);
    outroTimer = 0;
    const box = document.getElementById("stageOutro");
    if (box) box.hidden = true;
    document.getElementById("resultModal").classList.add("show");
  }

  // Life hit zero: end the run where it stands and offer a retry instead of a
  // results sheet (nothing is recorded, no points, no best score).
  function failStage() {
    if (!state.running) return;
    state.running = false;
    state.starting = false;
    cancelAnimationFrame(state.raf);
    audio.pause();
    audio.volume = 1;
    const vid = document.getElementById("stageVideo");
    if (vid) {
      vid.pause();
      vid.classList.remove("on");
    }
    releaseWakeLock();
    const scoreEl = document.getElementById("failScore");
    const missEl = document.getElementById("failMisses");
    if (scoreEl) scoreEl.textContent = state.score.toLocaleString();
    if (missEl) missEl.textContent = state.counts[LABELS.M];
    const box = document.getElementById("stageFail");
    if (box) box.hidden = false;
    document.body.classList.add("failing");
  }

  function hideFail() {
    const box = document.getElementById("stageFail");
    if (box) box.hidden = true;
    document.body.classList.remove("failing");
  }

  // Pause keeps the audio clock frozen so notes, judgement windows, life and
  // the timer all resume from exactly where the live stopped.
  function pause() {
    if (!state.running || state.paused) return;
    state.paused = true;
    cancelAnimationFrame(state.raf);
    state.raf = 0;
    audio.pause();
    const vid = document.getElementById("stageVideo");
    if (vid && !vid.paused) vid.pause();
    releaseWakeLock();
    activePointers.clear();
    state.laneHeld = laneEls.map(function () { return 0; });
    lanePads.forEach(function (b) { if (b) b.classList.remove("pressed"); });
    const songEl = document.getElementById("pauseSong");
    if (songEl && state.song) {
      songEl.textContent = state.song.title.toUpperCase() + " \u00b7 " +
        KLP48.DIFFICULTY_META[state.difficulty].label;
    }
    const box = document.getElementById("stagePause");
    if (box) box.hidden = false;
    document.body.classList.add("pausing");
  }

  function hidePause() {
    const box = document.getElementById("stagePause");
    if (box) box.hidden = true;
    document.body.classList.remove("pausing");
  }

  function resume() {
    if (!state.paused) return;
    state.paused = false;
    hidePause();
    state.perfLast = 0;
    state.perfAcc = 0;
    state.perfFrames = 0;
    state.perfLong = 0;
    state.perfDrops = 0;
    state.runStart = performance.now();
    const played = audio.play();
    if (played && played.catch) played.catch(function () { /* keep clock frozen until it plays */ });
    const vid = document.getElementById("stageVideo");
    if (vid && vid.dataset.song && state.song && state.song.video && !state.song.coverStage) {
      const vp = vid.play();
      if (vp && vp.catch) vp.catch(function () { /* autoplay blocked */ });
    }
    state.raf = requestAnimationFrame(loop);
    requestWakeLock();
  }

  function retry() {
    const song = state.song;
    const difficulty = state.difficulty;
    hideFail();
    stop();
    if (song) start(song, difficulty);
  }

  // Note elements are created only when they come into view: building the whole
  // chart up front left ~200 translated, shadowed layers on the GPU, which
  // stuttered tablets.
  function spawnNote(n) {
    if (n.el) return;
    const el = document.createElement("div");
    el.className = "note" + (n.type === "hold" ? " note-hold" : n.type === "slide" ? " note-slide" : n.type === "flick" ? " note-flick" : "");
    if ((n.type === "slide" || n.type === "hold") && n.toLane !== n.lane) {
      el.dataset.dir = n.dir > 0 ? "r" : "l";
    } else if (n.type === "flick") {
      el.dataset.dir = ["u", "r", "d", "l"][n.dir | 0] || "u";
    }
    laneEls[n.lane].appendChild(el);
    n.el = el;
    n.lastH = 0;
    n.skew = "";
  }

  async function start(song, difficulty) {
    if (state.running || state.starting) return;
    const chart = KLP48.getChart(song.id, difficulty);
    if (!chart || !chart.notes.length) return;

    state.song = song;
    state.difficulty = difficulty;
    resetState();
    state.notes = chart.notes.map(function (n) {
      return {
        time: n.time, lane: n.lane, toLane: typeof n.toLane === "number" ? n.toLane : n.lane,
        type: n.type || "tap",
        duration: n.duration || 0, dir: n.dir || 0,
        done: false, holding: false, gapAt: 0, pressDiff: Infinity,
        armed: false, sx: null, sy: null,
        el: null, lastH: 0, skew: ""
      };
    });

    laneEls.forEach(function (l) { l.replaceChildren(); });
    state.notes.forEach(function (n) { n.el = null; n.lastH = 0; n.skew = ""; });

    stageBackdrop(song, difficulty);
    updateStageBonus(song, difficulty);
    const diffEl = document.getElementById("gameDiff");
    if (diffEl) {
      diffEl.textContent = KLP48.DIFFICULTY_META[difficulty].label;
      diffEl.style.color = KLP48.DIFFICULTY_META[difficulty].color;
    }
    audio.src = song.audio;
    audio.currentTime = 0;
    document.getElementById("gameSongTitle").textContent = song.title.toUpperCase();
    document.getElementById("timer").textContent = "READY";
    state.endTime = state.notes.reduce(function (max, n) {
      return Math.max(max, n.time + (n.duration || 0));
    }, 0);
    // A shorter published cut caps the stage time so the run ends on the cut
    // even when the last note lands early.
    state.clipEnd = song.clipEnd || 0;
    // the stage is only measurable once its screen is visible
    state.laneH = lanesEl.clientHeight || state.laneH;
    state.laneW = lanesEl.clientWidth || state.laneW;
    state.laneRect = lanesEl.getBoundingClientRect();
    state.starting = true;

    state.pendingIntro = { song: song, difficulty: difficulty, chart: chart };
    showLoading(song, difficulty, chart);

    // Unlock playback while the tap gesture is still live, then hold the track
    // at 0 until the countdown ends (a muted blip nobody hears).
    audio.volume = 0;
    try { await audio.play(); } catch (err) { /* beginRun retries in earnest */ }
    if (!state.starting) { audio.volume = 1; return; }  // skipped mid-unlock
    audio.pause();
    audio.currentTime = 0;
    audio.volume = 1;
  }

  function loop() {
    if (!state.running || state.paused) return;
    if (!lowVideo) {
      const frameMs = performance.now();
      if (state.perfLast) {
        const dt = frameMs - state.perfLast;
        if (dt > 0 && dt < 250) {
          state.perfAcc += dt;
          state.perfFrames++;
          if (dt > 34) state.perfLong++;
        }
        if (state.perfAcc >= PERF_WINDOW_MS) {
          const fps = state.perfFrames / (state.perfAcc / 1000);
          const longRatio = state.perfFrames ? state.perfLong / state.perfFrames : 0;
          state.perfAcc = 0;
          state.perfFrames = 0;
          state.perfLong = 0;
          if (frameMs - state.runStart > 2500) {
            if (fps < PERF_MIN_FPS || longRatio > 0.25) {
              state.perfDrops++;
              if (state.perfDrops >= 2) enableLowMode();
            } else {
              state.perfDrops = Math.max(0, state.perfDrops - 1);
            }
          }
        }
      }
      state.perfLast = frameMs;
    }
    const now = clock();
    syncStageVideo();
    const travel = travelTime();
    const laneH = state.laneH || lanesEl.clientHeight;
    if (laneH !== state.laneH) state.laneH = laneH;
    // notes beyond the top of the road are invisible; skipping their style
    // writes keeps the per-frame style recalc small on phones
    const horizon = travel + 0.25;

    for (const n of state.notes) {
      if (n.done) continue;
      const toLine = n.time - now;
      if (n.type === "hold" || n.type === "slide") {
        const sweeping = n.toLane !== n.lane;
        if (!n.holding && toLine > horizon) continue;
        if (!n.el) spawnNote(n);
        if (n.holding) {
          if (sweeping && n.duration > 0) {
            // Follow the lane under the ribbon's head, with a little tolerance
            // either side: fingers don't cross lane borders with millisecond
            // precision on glass, and a short grace lets a fast drag catch up.
            const frac = Math.max(0, Math.min(1, (now - n.time) / n.duration));
            const pos = n.lane + (n.toLane - n.lane) * frac;
            let onPath = false;
            for (let l = 0; l < laneEls.length; l++) {
              if (state.laneHeld[l] > 0 && Math.abs(l - pos) <= 0.75) { onPath = true; break; }
            }
            if (onPath) n.gapAt = 0;
            else if (!n.gapAt) n.gapAt = now;
            else if (now - n.gapAt > 0.2) {
              n.holding = false;
              n.gapAt = 0;
              n.done = true;
              state.doneCount++;
              n.el.remove();
              registerMiss();
              if (!state.running) return;
              continue;
            }
          }
          if (now >= n.time + n.duration) { judgeHeld(n); continue; }
        } else {
          // If the lane is already held down as the head arrives, latch the note.
          // Long notes are usually pressed a little early and held, so requiring
          // a fresh press inside the judgement window made them always miss.
          if (state.laneHeld[n.lane] > 0 && toLine <= JUDGE.good && toLine >= -JUDGE.good) {
            n.holding = true;
            n.pressDiff = Math.min(Math.abs(toLine), JUDGE.perfect);
            n.gapAt = 0;
            n.el.classList.add("holding");
          } else if (toLine < -JUDGE.good) {
            n.done = true;
            state.doneCount++;
            n.el.remove();
            registerMiss();
            if (!state.running) return;
            continue;
          }
        }
        // Long note: the head sits on the judgement line at `time`; the body
        // trails behind it for `duration`. The element grows upward from the
        // head (::before is the head at the bottom edge), so the head lands on
        // the line exactly when `time` arrives.
        const height = Math.max(NOTE_H, (n.duration / travel) * laneH);
        const headY = laneH - (toLine / travel) * laneH;
        // Height and slant only change when the lane size changes, so write
        // them once instead of invalidating style every frame.
        if (height !== n.lastH) {
          n.lastH = height;
          n.el.style.height = height + "px";
        }
        n.el.style.transform = "translate3d(0," + (headY + NOTE_H / 2 - height) + "px,0)";
        if (sweeping) {
          // Slant the ribbon so its tail reaches the destination lane at the
          // exact moment the tail crosses the line.
          const laneW = (state.laneW || lanesEl.clientWidth) / (laneEls.length || 4);
          const dx = (n.toLane - n.lane) * laneW;
          const skew = (Math.atan2(-dx, height) * 180 / Math.PI).toFixed(2) + "deg";
          if (skew !== n.skew) {
            n.skew = skew;
            n.el.style.setProperty("--sweep-skew", skew);
          }
        }
        continue;
      }
      if (toLine > horizon) continue;
      if (!n.el) spawnNote(n);
      const y = laneH - (toLine / travel) * laneH;
      n.el.style.transform = "translate3d(0," + (y - NOTE_H / 2) + "px,0)";
      // An armed flick waits for its swipe (or release) instead of auto-missing;
      // a safety force-completes it if the pointer somehow never lifts.
      if (n.type === "flick" && n.armed) {
        if (now > n.time + JUDGE.good + 0.35) completeFlick(n, false);
        continue;
      }
      if (toLine < -JUDGE.good) {
        n.done = true;
        state.doneCount++;
        n.el.remove();
        registerMiss();
        if (!state.running) return;
      }
    }

    const completed = state.doneCount;
    // 1% steps are plenty for the gauge and avoid a style recalc every frame
    const pct = completed / state.notes.length * 100;
    if (Math.abs(pct - state.lastPct) >= 1) {
      state.lastPct = pct;
      setProgress(pct);
    }
    const remain = Math.max(0, state.endTime + 2 - now).toFixed(1) + "s";
    if (remain !== state.lastTimer) {
      state.lastTimer = remain;
      dom.timer.textContent = remain;
    }

    if (completed === state.notes.length || now > state.endTime + 2 || (state.clipEnd && now >= state.clipEnd)) {
      finish();
      return;
    }
    state.raf = requestAnimationFrame(loop);
  }

  function registerMiss() {
    if (!state.running) return;
    state.counts[LABELS.M]++;
    state.combo = 0;
    state.judged++;
    setLife(state.health - (MISS_DAMAGE[state.difficulty] || 9));
    flashLife();
    showFeedback(LABELS.M);
    vibrate(30);
    render();
    if (state.health <= 0) failStage();
  }

  function hit(lane, x, y) {
    if (!state.running || state.paused) return;
    vibrate(8);
    flashLane(lane);
    const now = clock();
    let target = null;
    let diff = Infinity;
    for (const n of state.notes) {
      if (n.done || n.lane !== lane) continue;
      if ((n.type === "hold" || n.type === "slide") && n.holding) continue;
      if (n.type === "flick" && n.armed) continue;
      const d = Math.abs(n.time - now);
      if (d < diff) { diff = d; target = n; }
    }
    if (!target || diff > JUDGE.good) return;

    // Long notes are judged when their tail is reached (see judgeHeld), so the
    // press here only latches the hold.
    if (target.type === "hold" || target.type === "slide") {
      if (!target.el) spawnNote(target);
      target.holding = true;
      target.pressDiff = diff;
      target.gapAt = 0;
      target.el.classList.add("holding");
      vibrate(10);
      return;
    }

    // Flick notes arm on press and finish on the swipe (or release), so the
    // touch-down alone never scores them outright.
    if (target.type === "flick") {
      if (!target.el) spawnNote(target);
      target.armed = true;
      target.pressDiff = diff;
      target.sx = (typeof x === "number") ? x : null;
      target.sy = (typeof y === "number") ? y : null;
      target.el.classList.add("armed");
      vibrate(10);
      return;
    }

    target.done = true;
    state.doneCount++;
    if (target.el) target.el.remove();
    score(target, diff);
  }

  // Finish an armed flick: a swipe is judged on its own timing, a plain tap or
  // release is capped to GOOD so flicking is rewarded without being mandatory.
  function completeFlick(n, viaSwipe) {
    if (n.done) return;
    const now = clock();
    const diff = Math.abs(n.time - now);
    n.done = true;
    state.doneCount++;
    if (n.el) n.el.remove();
    if (diff > JUDGE.good) { registerMiss(); return; }
    score(n, viaSwipe ? diff : Math.max(diff, (JUDGE.perfect + JUDGE.good) / 2));
  }

  // Releasing the lane early breaks a long note; it then counts as a miss the
  // moment the head window closes. The last HOLD_GRACE seconds forgive an
  // early lift: fingers always come off the glass a touch before the ribbon
  // tail visually lands, and the hand-style reference games use the same
  // 100ms grace so a hold still feels touchable.
  function release(lane) {
    if (!state.running || state.paused) return;
    const now = clock();
    for (const n of state.notes) {
      if (n.done || n.lane !== lane || n.type !== "hold" || !n.holding) continue;
      // Sweeping long notes are judged by the lane under the head each frame
      // (with a short grace), so dragging off the start lane must not break them.
      if (n.toLane !== undefined && n.toLane !== n.lane) continue;
      if (now >= n.time + n.duration - HOLD_GRACE) { judgeHeld(n); continue; }
      n.holding = false;
      if (n.el) n.el.classList.remove("holding");
    }
  }

  function judgeHeld(n) {
    if (n.done) return;
    n.done = true;
    state.doneCount++;
    if (n.el) n.el.remove();
    score(n, n.pressDiff);
  }

  function score(n, diff) {
    let label, points;
    if (diff <= JUDGE.superPerfect) { label = LABELS.SP; points = 100; }
    else if (diff <= JUDGE.perfect) { label = LABELS.P; points = 90; }
    else { label = LABELS.G; points = 55; }

    state.counts[label]++;
    state.judged++;
    state.accuracyPoints += points;
    state.combo++;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    state.score += Math.round(points * (1 + Math.min(state.combo, 100) / 100) * (1 + state.cardBonus));
    setLife(state.health + (HIT_HEAL[label] || 0));
    showFeedback(label);
    vibrate(10);
    render();
    comboMilestone();
  }

  // stop() tears the run down. keepMedia=true leaves the audio + MV playing
  // (used for the post-clear breather); the media is paused when the card shows.
  function stop(keepMedia) {
    state.running = false;
    state.starting = false;
    state.paused = false;
    state.pendingIntro = null;
    state.laneHeld = laneEls.map(function () { return 0; });
    activePointers.clear();
    lanePads.forEach(function (b) { if (b) b.classList.remove("pressed"); });
    cancelAnimationFrame(state.raf);
    clearInterval(introTimer);
    introTimer = 0;
    clearTimeout(outroTimer);
    outroTimer = 0;
    clearTimeout(burstTimer);
    burstTimer = 0;
    const burst = document.getElementById("comboBurst");
    if (burst) { burst.hidden = true; burst.classList.remove("go"); }
    hideLoading();
    if (!keepMedia) {
      audio.pause();
      audio.volume = 1;
      const vid = document.getElementById("stageVideo");
      if (vid) {
        vid.pause();
        vid.classList.remove("on");
      }
    }
    const introBox = document.getElementById("stageIntro");
    if (introBox) introBox.hidden = true;
    const outroBox = document.getElementById("stageOutro");
    if (outroBox) outroBox.hidden = true;
    const failBox = document.getElementById("stageFail");
    if (failBox) failBox.hidden = true;
    hidePause();
    document.body.classList.remove("introing", "resulting", "failing");
    laneEls.forEach(function (l) { l.replaceChildren(); });
    if (!keepMedia) releaseWakeLock();
  }

  // finish() is only reached when the chart is played to the end.
  function finish() {
    if (!state.running) return;
    const accuracy = state.judged ? state.accuracyPoints / state.judged : 100;
    setProgress(100);  // the run is complete: park the results bar at full
    const result = KLP48.Save.recordResult(state.song.id, state.difficulty, {
      score: state.score,
      combo: state.maxCombo,
      accuracy: accuracy,
      plays: 1,
      cleared: true
    });

    // Rewards: points from score, plus a card on the first clear of this chart.
    KLP48.Save.earn(state.score / 1000);
    let reward = "+" + Math.round(state.score / 1000) + " PTS";
    if (result.firstClear) {
      const grant = KLP48.Cards.grantRandom();
      reward += " · FIRST CLEAR: " + (grant.isNew ? "NEW " : "") + grant.card.name + " [" + grant.card.rarity + "]";
    }
    document.getElementById("resultReward").textContent = reward;

    // Halt gameplay but let the music + MV keep playing through the breather.
    stop(true);
    render();
    if (typeof KLP48.refreshHeader === "function") KLP48.refreshHeader();

    const counts = state.counts;
    document.getElementById("resultTitle").textContent = counts[LABELS.M] === 0 ? "FULL COMBO!" : "STAGE CLEAR";
    document.getElementById("newRecord").hidden = !result.isNewBest;
    document.getElementById("finalScore").textContent = state.score.toLocaleString();

    // Results portrait: the equipped member's top card, so the sheet reads like
    // a postcard from the member whose stage just wrapped.
    const trio = equippedTrio(state.song, state.difficulty);
    const deckCards = activeDeckCards();
    const card = deckCards[0] || (trio ? trio.SSR || trio.SR || trio.R : null);
    const portrait = document.getElementById("resultMember");
    if (portrait) {
      if (card) { portrait.src = card.art; portrait.alt = card.name + " " + card.rarity; }
      else { portrait.removeAttribute("src"); portrait.alt = ""; }
    }
    document.getElementById("resultMemberName").textContent = card ? card.name : state.song.title;
    document.getElementById("resultMemberTag").textContent = card ? card.rarity + " · " + state.song.title : "";
    const bonusEl = document.getElementById("resultBonus");
    bonusEl.hidden = !state.cardBonus;
    if (state.cardBonus) bonusEl.textContent = "+" + Math.round(state.cardBonus * 100) + "% CARD BONUS";
    document.getElementById("resultSong").textContent = state.song.title.toUpperCase();
    const diffTag = document.getElementById("resultDiff");
    const diffMeta = KLP48.DIFFICULTY_META[state.difficulty];
    diffTag.textContent = diffMeta.label;
    diffTag.style.color = diffMeta.color;

    // Clear flags and the per-judgement bars on the results sheet.
    document.getElementById("resultAllCombo").hidden = counts[LABELS.M] > 0;
    document.getElementById("resultAllPerfect").hidden = !(state.judged > 0 && counts[LABELS.SP] === state.judged);
    const judged = state.judged || 1;
    [["superPerfectBar", LABELS.SP], ["perfectBar", LABELS.P],
     ["goodBar", LABELS.G], ["missBar", LABELS.M]].forEach(function (pair) {
      const el = document.getElementById(pair[0]);
      if (el) el.style.width = (counts[pair[1]] / judged * 100).toFixed(1) + "%";
    });

    // Rank badge, graded on accuracy the way the SuperStar-style results screen reads.
    const rank = accuracy >= 95 ? "S" : accuracy >= 88 ? "A" : accuracy >= 78 ? "B" : accuracy >= 65 ? "C" : "D";
    const badge = document.getElementById("resultRank");
    if (badge) {
      badge.className = "rank-badge rank-" + rank;
      badge.textContent = rank;
      const tag = document.createElement("small");
      tag.textContent = "RANK";
      badge.appendChild(tag);
    }
    // Outro beat first (rank + score), then the full results sheet. Hold the
    // finished stage for a 10s breather (music + MV still playing) before the
    // card appears; pausing the media is what settles the stage into the card.
    clearTimeout(outroTimer);
    outroTimer = setTimeout(function () {
      stop();
      showOutro(rank, accuracy, counts[LABELS.M] === 0);
    }, 10000);
  }

  return {
    init: init,
    start: start,
    stop: stop,
    stageMember: stageMember,
    retry: retry,
    pause: pause,
    resume: resume,
    isRunning: function () { return state.running; },
    isPaused: function () { return state.paused; }
  };
})();
