"use strict";
// SUPERSTAR KLP48 — shared data registry (songs, members, difficulty meta).
// Cards live in their own module so card data stays separate from song data.
window.KLP48 = window.KLP48 || {};

KLP48.DIFFICULTIES = ["easy", "normal", "hard"];

KLP48.DIFFICULTY_META = {
  easy: { id: "easy", label: "EASY", color: "#8be7d2" },
  normal: { id: "normal", label: "NORMAL", color: "#f3d18b" },
  hard: { id: "hard", label: "HARD", color: "#f2a0c4" }
};

// Member roster (from the "Member Kabesha" photo set, grouped by generation).
// Card themes/artwork live in js/cards.js so card data stays separate from songs.
KLP48.MEMBERS = [
  "Cocoa", "Haruka", "Lucine", "Suzuha", "Yurina",
  "Aisha", "Alice", "Cindy", "Diva", "Hana", "Isabel", "Joo", "Kei", "Maia", "Mashiro", "Sharleez", "Shu Zhen", "Tara",
  "Amanda", "Ann Drea", "Devi", "Hillary", "Khalies", "Salwa", "Tiffany", "Yishyan"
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
  const song = KLP48.CHARTS[songId];
  return song ? song[difficulty] || null : null;
};

KLP48.formatDuration = function (seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m + ":" + String(s).padStart(2, "0");
};
