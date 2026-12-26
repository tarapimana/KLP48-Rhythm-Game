"use strict";
// BINTANG RITMA KLP48 — shared data registry (songs, members, difficulty meta).
// Cards live in their own module so card data stays separate from song data.
window.KLP48 = window.KLP48 || {};

KLP48.DIFFICULTIES = ["easy", "normal", "hard"];

KLP48.DIFFICULTY_META = {
  easy: { id: "easy", label: "EASY", color: "#178f6c" },
  normal: { id: "normal", label: "NORMAL", color: "#1f7ac2" },
  hard: { id: "hard", label: "HARD", color: "#e03564" }
};

// Member roster (from the "Member Kabesha" photo set, grouped by generation).
// Card themes/artwork live in js/cards.js so card data stays separate from songs.
KLP48.MEMBERS = [
  "Aisha", "Alice", "Diva", "Hana", "Isabel", "Joo", "Kei", "Maia", "Mashiro", "Sharleez", "Shu Zhen", "Tara",
  "Amanda", "Ann Drea", "Devi", "Hillary", "Khalies", "Salwa", "Tiffany", "Yishyan"
];

// Mission pool. Five of these are drawn for each calendar day (see
// KLP48.dailyMissions), so the board rotates daily. Progress is measured from
// the day's own activity, not lifetime totals.
KLP48.MISSIONS = [
  // tier: easy / medium / hard. Every mission pays points, fan XP, one or more
  // free Kerana Ku Suka / Green Flash cards, and diamonds.
  { id: "first-stage", title: "FIRST STAGE", desc: "Play a live today", metric: "plays", target: 1, tier: "easy", reward: 100, xp: 20, cards: 1, diamonds: 2, icon: "i-play" },
  { id: "warm-up", title: "WARM UP", desc: "Play 3 lives today", metric: "plays", target: 3, tier: "easy", reward: 150, xp: 30, cards: 1, diamonds: 3, icon: "i-music" },
  { id: "stage-regular", title: "STAGE REGULAR", desc: "Play 10 lives today", metric: "plays", target: 10, tier: "medium", reward: 300, xp: 60, cards: 1, diamonds: 6, icon: "i-music" },
  { id: "stage-star", title: "STAGE STAR", desc: "Play 25 lives today", metric: "plays", target: 25, tier: "hard", reward: 600, xp: 120, cards: 2, diamonds: 12, icon: "i-play" },
  { id: "card-scout", title: "CARD SCOUT", desc: "Collect 3 different cards", metric: "cards", target: 3, tier: "easy", reward: 150, xp: 30, cards: 1, diamonds: 3, icon: "i-cards" },
  { id: "card-swipe", title: "CARD SWIPE", desc: "Collect 5 different cards", metric: "cards", target: 5, tier: "medium", reward: 250, xp: 50, cards: 1, diamonds: 5, icon: "i-cards" },
  { id: "card-hunter", title: "CARD HUNTER", desc: "Collect 10 different cards", metric: "cards", target: 10, tier: "medium", reward: 400, xp: 80, cards: 1, diamonds: 8, icon: "i-cards" },
  { id: "card-collector", title: "COLLECTOR", desc: "Collect 25 different cards", metric: "cards", target: 25, tier: "hard", reward: 650, xp: 130, cards: 2, diamonds: 13, icon: "i-cards" },
  { id: "mid-roller", title: "MID ROLLER", desc: "Reach 25,000 in a live", metric: "best", target: 25000, tier: "medium", reward: 250, xp: 50, cards: 1, diamonds: 5, icon: "i-star" },
  { id: "high-roller", title: "HIGH ROLLER", desc: "Reach 50,000 in a live", metric: "best", target: 50000, tier: "hard", reward: 500, xp: 100, cards: 2, diamonds: 10, icon: "i-star" },
  { id: "stage-legend", title: "STAGE LEGEND", desc: "Reach 100,000 in a live", metric: "best", target: 100000, tier: "hard", reward: 750, xp: 150, cards: 2, diamonds: 15, icon: "i-star" },
  { id: "daily-dip", title: "DAILY DIP", desc: "Claim today's daily pack", metric: "claims", target: 1, tier: "easy", reward: 150, xp: 30, cards: 1, diamonds: 3, icon: "i-gift" }
];

KLP48.MISSIONS_PER_DAY = 5;

// Deterministic daily draw: the same date always yields the same five tasks on
// every device, and the board changes when the calendar day changes.
KLP48.dailyMissions = function (dayKey) {
  const pool = KLP48.MISSIONS.slice();
  let seed = 2166136261;
  const key = String(dayKey || "");
  for (let i = 0; i < key.length; i++) {
    seed ^= key.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  function rnd() {
    // xorshift32
    seed ^= seed << 13; seed >>>= 0;
    seed ^= seed >>> 17;
    seed ^= seed << 5; seed >>>= 0;
    return seed / 4294967296;
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const swap = pool[i];
    pool[i] = pool[j];
    pool[j] = swap;
  }
  return pool.slice(0, Math.min(KLP48.MISSIONS_PER_DAY, pool.length));
};

// Weekly draw uses the same real mission pool, seeded by the week's Monday key.
KLP48.weeklyMissions = function (weekKey) {
  const pool = KLP48.MISSIONS.slice();
  let seed = 2166136261;
  const key = "weekly:" + String(weekKey || "");
  for (let i = 0; i < key.length; i++) {
    seed ^= key.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  function rnd() {
    seed ^= seed << 13; seed >>>= 0;
    seed ^= seed >>> 17;
    seed ^= seed << 5; seed >>>= 0;
    return seed / 4294967296;
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const swap = pool[i];
    pool[i] = pool[j];
    pool[j] = swap;
  }
  return pool.slice(0, Math.min(KLP48.MISSIONS_PER_DAY, pool.length));
};

// Song registry. Each entry is self-contained: audio path, cover art and the
// chart ids it maps to in KLP48.CHARTS. Add new songs here + charts.js.
KLP48.SONGS = [
  {
    id: "kerana-ku-suka",
    title: "Kerana Ku Suka",
    artist: "KLP48",
    single: "6TH SINGLE",
    featured: true,
    bpm: 158,        // real tempo of the track — the chart is mapped on this grid
    duration: 80,     // playable cut: 1:20, so the 90s MV covers the run + 10s breather
    clipEnd: 80,      // the rest of the track ships later as a separate song
    audio: "audio/kerana-ku-suka.mp3",
    video: "assets/videos/kerana-ku-suka.mp4?v=2",  // stage backdrop: MV 0:25 → 1:55 (2K)
    videoHd: "assets/videos/kerana-ku-suka-1080.mp4?v=1",  // lighter 1080p clip for touch devices
    videoSd: "assets/videos/kerana-ku-suka-720.mp4?v=1",   // 720p safety net for weak GPUs
    cover: "assets/covers/kerana-ku-suka.png",
    difficulties: ["easy", "normal", "hard"]
  },
  {
    id: "heavy-rotation",
    title: "Heavy Rotation",
    artist: "KLP48",
    single: "1ST SINGLE",
    bpm: 178,
    duration: 113,    // playable cut: 1:53, so the 123s MV covers the run + 10s breather
    clipEnd: 113,
    audio: "audio/heavy-rotation.mp3",
    video: "assets/videos/heavy-rotation.mp4?v=1",      // stage backdrop: MV 0:27 → 2:30 (2K), runs in lockstep with the audio clip
    videoHd: "assets/videos/heavy-rotation-1080.mp4?v=1",  // lighter 1080p clip for touch devices
    videoSd: "assets/videos/heavy-rotation-720.mp4?v=1",   // 720p safety net for weak GPUs
    previewStart: 8,  // library standby snippet: 0:08 → 0:28
    previewEnd: 28,
    cover: "assets/covers/heavy-rotation.png",
    difficulties: ["easy", "normal", "hard"]
  },
  {
    id: "green-flash",
    title: "Green Flash",
    artist: "KLP48",
    single: "2ND SINGLE",
    bpm: 192,        // real tempo of the track — the chart is mapped on this grid
    duration: 108,    // playable cut: 1:48, trimmed from the uploaded master
    clipEnd: 108,
    audio: "audio/green-flash.mp3",
    cover: "assets/covers/green-flash.png",
    difficulties: ["easy", "normal", "hard"]
  }
];

KLP48.getSong = function (id) {
  return KLP48.SONGS.find(function (s) { return s.id === id; }) || null;
};

// Phones and tablets get the 1080p clips: many mobile chipsets have no hardware
// 1440p H.264 decoder and decode 2K in software, which stutters the whole game.
KLP48.wantsLiteVideo = function () {
  if (navigator.maxTouchPoints > 0) return true;
  if ("ontouchstart" in window) return true;
  if (window.matchMedia) {
    if (window.matchMedia("(pointer: coarse)").matches) return true;
    if (window.matchMedia("(hover: none)").matches) return true;
  }
  const mem = navigator.deviceMemory;
  return !!(mem && mem <= 4);
};

KLP48.pickVideo = function (song, sd) {
  if (sd && song.videoSd) return song.videoSd;
  if (!KLP48.wantsLiteVideo()) return song.video;
  return song.videoHd || song.video;
};

KLP48.getChart = function (songId, difficulty) {
  const song = KLP48.getSong(songId);
  let chart = null;
  if (typeof KLP48.buildChart === "function") chart = KLP48.buildChart(songId, difficulty);
  else {
    const songCharts = KLP48.CHARTS[songId];
    chart = songCharts ? songCharts[difficulty] || null : null;
  }
  if (!chart) return null;
  // Songs can be published as an excerpt: only notes inside the window play.
  // Times stay on the track's own clock, so a seek into the excerpt lines up.
  if (song && song.clipEnd) {
    const start = song.clipStart || 0;
    const end = song.clipEnd;
    const kept = chart.notes.filter(function (n) {
      return n.time >= start && n.time + (n.duration || 0) <= end;
    });
    chart = { level: chart.level, notes: kept };
  }
  return chart;
};

KLP48.formatDuration = function (seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m + ":" + String(s).padStart(2, "0");
};
