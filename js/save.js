"use strict";
// SUPERSTAR KLP48 — local save system.
// Progress lives in localStorage only (no cloud accounts). Schema is versioned
// so EXPORT/IMPORT progress can validate data before applying it (Phase 4).
window.KLP48 = window.KLP48 || {};

KLP48.Save = (function () {
  const KEY = "klp48-save-v1";

  function defaults() {
    return {
      version: 1,
      bestScores: {},   // { songId: { diff: { score, combo, accuracy, plays, cleared } } }
      settings: { noteSpeed: 5, vibration: true, audioOffset: 0 },
      stats: { totalPlays: 0 }
    };
  }

  let data = defaults();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          data = Object.assign(defaults(), parsed);
          data.settings = Object.assign(defaults().settings, parsed.settings || {});
          data.stats = Object.assign(defaults().stats, parsed.stats || {});
          data.bestScores = parsed.bestScores && typeof parsed.bestScores === "object" ? parsed.bestScores : {};
        }
      } else {
        migrateLegacy();
      }
    } catch (err) {
      data = defaults();
    }
    return data;
  }

  // v03 prototype keys -> v1 schema (best score was recorded at the default
  // NORMAL difficulty of the only song).
  function migrateLegacy() {
    const legacyBest = Number(localStorage.getItem("klp48-best-score") || 0);
    const legacyPlays = Number(localStorage.getItem("klp48-play-count") || 0);
    if (legacyBest > 0 || legacyPlays > 0) {
      recordResult("kerana-ku-suka", "normal", {
        score: legacyBest,
        combo: 0,
        accuracy: 0,
        plays: legacyPlays,
        cleared: legacyBest > 0
      });
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (err) { /* storage full or blocked: keep playing in memory */ }
  }

  function entry(songId, diff) {
    return (data.bestScores[songId] && data.bestScores[songId][diff]) || null;
  }

  // Keeps the best result per song/difficulty and accumulates play stats.
  function recordResult(songId, diff, result) {
    if (!data.bestScores[songId]) data.bestScores[songId] = {};
    const prev = data.bestScores[songId][diff] || { score: 0, combo: 0, accuracy: 0, plays: 0, cleared: false };
    const isNewBest = result.score > prev.score;
    data.bestScores[songId][diff] = {
      score: Math.max(prev.score, result.score || 0),
      combo: Math.max(prev.combo, result.combo || 0),
      accuracy: isNewBest ? (result.accuracy || 0) : prev.accuracy,
      plays: prev.plays + (result.plays || 1),
      cleared: prev.cleared || !!result.cleared
    };
    data.stats.totalPlays += result.plays || 1;
    save();
    return isNewBest;
  }

  // Points = total of all best scores.
  function points() {
    let total = 0;
    for (const songId in data.bestScores) {
      for (const diff in data.bestScores[songId]) {
        total += data.bestScores[songId][diff].score || 0;
      }
    }
    return total;
  }

  load();

  return {
    get data() { return data; },
    load: load,
    save: save,
    entry: entry,
    recordResult: recordResult,
    points: points
  };
})();
