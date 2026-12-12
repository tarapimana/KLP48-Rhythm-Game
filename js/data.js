"use strict";
// SUPERSTAR KLP48 — shared data registry (songs, members, difficulty meta).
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

// Missions shown beside the daily rewards. Progress is measured from data the
// save already keeps ("metric"), so a mission never needs its own counter.
KLP48.MISSIONS = [
  { id: "first-stage", title: "FIRST STAGE", desc: "Play your first live", metric: "plays", target: 1, reward: 100, icon: "i-play" },
  { id: "stage-regular", title: "STAGE REGULAR", desc: "Play 10 lives", metric: "plays", target: 10, reward: 300, icon: "i-music" },
  { id: "card-hunter", title: "CARD HUNTER", desc: "Collect 10 different cards", metric: "cards", target: 10, reward: 400, icon: "i-cards" },
  { id: "high-roller", title: "HIGH ROLLER", desc: "Reach 50,000 in a live", metric: "best", target: 50000, reward: 500, icon: "i-star" },
  { id: "regular-fan", title: "REGULAR FAN", desc: "Claim 3 daily packs", metric: "claims", target: 3, reward: 300, icon: "i-gift" }
];

// Song registry. Each entry is self-contained: audio path, cover art and the
// chart ids it maps to in KLP48.CHARTS. Add new songs here + charts.js.
KLP48.SONGS = [
  {
    id: "kerana-ku-suka",
    title: "Kerana Ku Suka",
    subtitle: "Kimi no Koto ga Suki Dakara",
    artist: "KLP48",
    bpm: 108,
    duration: 245,
    audio: "audio/kerana-ku-suka.mp3",
    cover: "assets/covers/kerana-ku-suka.png",
    difficulties: ["easy", "normal", "hard"]
  }
];

KLP48.getSong = function (id) {
  return KLP48.SONGS.find(function (s) { return s.id === id; }) || null;
};

KLP48.getChart = function (songId, difficulty) {
  if (typeof KLP48.buildChart === "function") return KLP48.buildChart(songId, difficulty);
  const song = KLP48.CHARTS[songId];
  return song ? song[difficulty] || null : null;
};

KLP48.formatDuration = function (seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m + ":" + String(s).padStart(2, "0");
};
