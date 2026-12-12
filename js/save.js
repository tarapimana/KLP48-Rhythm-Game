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
      points: 0,        // wallet: earned from plays, first clears and daily packs
      bestScores: {},   // { songId: { diff: { score, combo, accuracy, plays, cleared } } }
      cards: {},        // { cardId: copyCount }
      profile: { name: "KLP48 FAN", oshi: null }, // player name + favourite member
      missions: { claimed: {} }, // mission id -> true once its reward is taken
      daily: { lastClaim: null, streak: 0, totalClaims: 0 },
      shop: { freeAt: 0 }, // ms timestamp of the last free shop pack
      settings: { noteSpeed: 5, vibration: true, audioOffset: 0 },
      stats: { totalPlays: 0 }
    };
  }

  let data = defaults();

  function sumOfBest() {
    let total = 0;
    for (const songId in data.bestScores) {
      for (const diff in data.bestScores[songId]) {
        total += data.bestScores[songId][diff].score || 0;
      }
    }
    return total;
  }

  // Cards whose member left the roster no longer exist in the pool; saved
  // copies of them are dropped so the save matches what the game can show.
  // Import drops unknown ids too.
  function knownCards(map) {
    const out = {};
    for (const id of Object.keys(map)) {
      if (KLP48.Cards && !KLP48.Cards.get(id)) continue;
      out[id] = map[id];
    }
    return out;
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          data = Object.assign(defaults(), parsed);
          data.settings = Object.assign(defaults().settings, parsed.settings || {});
          data.stats = Object.assign(defaults().stats, parsed.stats || {});
          data.daily = Object.assign(defaults().daily, parsed.daily || {});
          data.shop = Object.assign(defaults().shop, parsed.shop || {});
          data.profile = Object.assign(defaults().profile, parsed.profile || {});
          data.missions = Object.assign(defaults().missions, parsed.missions || {});
          if (!isObj(data.missions.claimed)) data.missions.claimed = {};
          // A save can name a member who is no longer on the roster.
          if (data.profile.oshi && KLP48.MEMBERS.indexOf(data.profile.oshi) < 0) data.profile.oshi = null;
          if (typeof data.profile.name !== "string" || !data.profile.name.trim()) data.profile.name = defaults().profile.name;
          data.cards = parsed.cards && typeof parsed.cards === "object" ? knownCards(parsed.cards) : {};
          data.bestScores = parsed.bestScores && typeof parsed.bestScores === "object" ? parsed.bestScores : {};
          // Saves from Phase 1/2 had no points wallet: seed it from best scores.
          if (typeof parsed.points !== "number") data.points = sumOfBest();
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
  // Returns { isNewBest, firstClear }.
  function recordResult(songId, diff, result) {
    if (!data.bestScores[songId]) data.bestScores[songId] = {};
    const prev = data.bestScores[songId][diff] || { score: 0, combo: 0, accuracy: 0, plays: 0, cleared: false };
    const isNewBest = result.score > prev.score;
    const firstClear = !!result.cleared && !prev.cleared;
    data.bestScores[songId][diff] = {
      score: Math.max(prev.score, result.score || 0),
      combo: Math.max(prev.combo, result.combo || 0),
      accuracy: isNewBest ? (result.accuracy || 0) : prev.accuracy,
      plays: prev.plays + (result.plays || 1),
      cleared: prev.cleared || !!result.cleared
    };
    data.stats.totalPlays += result.plays || 1;
    save();
    return { isNewBest: isNewBest, firstClear: firstClear };
  }

  // Adds points to the wallet (plays, first clears, daily packs).
  function earn(amount) {
    data.points += Math.max(0, Math.round(amount || 0));
    save();
    return data.points;
  }

  // Spends points on a shop pack. Returns false (and changes nothing) when the
  // wallet is short, so callers can keep buttons disabled with one check.
  function spend(amount) {
    const cost = Math.max(0, Math.round(amount || 0));
    if (data.points < cost) return false;
    data.points -= cost;
    save();
    return true;
  }

  /* ---------- export / import progress ---------- */

  function exportJSON() {
    return JSON.stringify({
      format: "klp48-save",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: data
    }, null, 2);
  }

  function isObj(v) { return !!v && typeof v === "object" && !Array.isArray(v); }

  function safeKey(k) {
    return typeof k === "string" && k.length > 0 && k.length <= 64 &&
      k !== "__proto__" && k !== "constructor" && k !== "prototype";
  }

  function clampInt(v, min, max) {
    return Math.max(min, Math.min(max, Math.round(v)));
  }

  // Validates an imported progress file. On success returns { ok, summary } and
  // REPLACES local progress with the imported data; on failure returns
  // { ok: false, errors } and leaves local progress untouched.
  function importJSON(text) {
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      return { ok: false, errors: ["File is not valid JSON."] };
    }

    const src = isObj(parsed) && parsed.format === "klp48-save" && isObj(parsed.data) ? parsed.data : parsed;
    if (!isObj(src)) return { ok: false, errors: ["Not a SUPERSTAR KLP48 progress file."] };

    const errors = [];
    const clean = defaults();
    let dropped = 0;

    if (typeof src.points !== "number" || !isFinite(src.points) || src.points < 0) {
      errors.push('"points" must be a non-negative number.');
    } else {
      clean.points = clampInt(src.points, 0, 1e9);
    }

    if (!isObj(src.bestScores)) {
      errors.push('"bestScores" is missing or invalid.');
    } else {
      for (const songId of Object.keys(src.bestScores)) {
        if (!safeKey(songId)) { errors.push('"bestScores" contains an invalid song id.'); continue; }
        const perDiff = src.bestScores[songId];
        if (!isObj(perDiff)) { errors.push('"bestScores.' + songId + '" must be an object.'); continue; }
        for (const diff of Object.keys(perDiff)) {
          if (!safeKey(diff)) { errors.push('"bestScores" contains an invalid difficulty id.'); continue; }
          const e = perDiff[diff];
          const numeric = isObj(e) && typeof e.score === "number" && isFinite(e.score) && e.score >= 0 &&
            typeof e.combo === "number" && isFinite(e.combo) && e.combo >= 0 &&
            typeof e.plays === "number" && isFinite(e.plays) && e.plays >= 0;
          if (!numeric) { errors.push('"bestScores.' + songId + '.' + diff + '" is invalid.'); continue; }
          if (!clean.bestScores[songId]) clean.bestScores[songId] = {};
          clean.bestScores[songId][diff] = {
            score: clampInt(e.score, 0, 1e9),
            combo: clampInt(e.combo, 0, 1e6),
            accuracy: typeof e.accuracy === "number" && isFinite(e.accuracy) ? Math.max(0, Math.min(100, e.accuracy)) : 0,
            plays: clampInt(e.plays, 0, 1e6),
            cleared: !!e.cleared
          };
        }
      }
    }

    if (!isObj(src.cards)) {
      errors.push('"cards" is missing or invalid.');
    } else {
      for (const rawId of Object.keys(src.cards)) {
        const count = src.cards[rawId];
        if (!safeKey(rawId) || typeof count !== "number" || !isFinite(count) || count < 1) {
          errors.push('"cards" contains an invalid entry.');
          continue;
        }
        // Unknown ids (e.g. removed members or a future version) are ignored.
        const id = rawId;
        if (!KLP48.Cards || !KLP48.Cards.get(id)) { dropped++; continue; }
        clean.cards[id] = clampInt((clean.cards[id] || 0) + count, 1, 999);
      }
    }

    if (src.settings != null && !isObj(src.settings)) {
      errors.push('"settings" must be an object.');
    } else if (isObj(src.settings)) {
      const s = src.settings;
      if (s.noteSpeed != null) {
        if (typeof s.noteSpeed !== "number" || !isFinite(s.noteSpeed)) errors.push('"settings.noteSpeed" must be a number.');
        else clean.settings.noteSpeed = clampInt(s.noteSpeed, 1, 10);
      }
      if (s.audioOffset != null) {
        if (typeof s.audioOffset !== "number" || !isFinite(s.audioOffset)) errors.push('"settings.audioOffset" must be a number.');
        else clean.settings.audioOffset = clampInt(s.audioOffset, -300, 300);
      }
      if (s.vibration != null) clean.settings.vibration = !!s.vibration;
    }

    if (src.daily != null && !isObj(src.daily)) {
      errors.push('"daily" must be an object.');
    } else if (isObj(src.daily)) {
      const d = src.daily;
      if (d.lastClaim != null && !/^\d{4}-\d{2}-\d{2}$/.test(String(d.lastClaim))) {
        errors.push('"daily.lastClaim" must be a date string or null.');
      } else {
        clean.daily.lastClaim = d.lastClaim == null ? null : String(d.lastClaim);
      }
      if (d.streak != null) {
        if (typeof d.streak !== "number" || !isFinite(d.streak) || d.streak < 0) errors.push('"daily.streak" is invalid.');
        else clean.daily.streak = clampInt(d.streak, 0, 3650);
      }
      if (d.totalClaims != null) {
        if (typeof d.totalClaims !== "number" || !isFinite(d.totalClaims) || d.totalClaims < 0) errors.push('"daily.totalClaims" is invalid.');
        else clean.daily.totalClaims = clampInt(d.totalClaims, 0, 1e6);
      }
    }

    if (src.shop != null && !isObj(src.shop)) {
      errors.push('"shop" must be an object.');
    } else if (isObj(src.shop) && src.shop.freeAt != null) {
      if (typeof src.shop.freeAt !== "number" || !isFinite(src.shop.freeAt) || src.shop.freeAt < 0) {
        errors.push('"shop.freeAt" is invalid.');
      } else {
        clean.shop.freeAt = clampInt(src.shop.freeAt, 0, Date.now() + 864e5);
      }
    }

    if (src.missions != null && !isObj(src.missions)) {
      errors.push('"missions" must be an object.');
    } else if (isObj(src.missions) && src.missions.claimed != null) {
      if (!isObj(src.missions.claimed)) {
        errors.push('"missions.claimed" must be an object.');
      } else {
        for (const id of Object.keys(src.missions.claimed)) {
          if (!safeKey(id) || !(KLP48.MISSIONS || []).some(function (m) { return m.id === id; })) {
            errors.push('"missions.claimed" contains an unknown mission.');
            continue;
          }
          if (src.missions.claimed[id]) clean.missions.claimed[id] = true;
        }
      }
    }

    if (src.profile != null && !isObj(src.profile)) {
      errors.push('"profile" must be an object.');
    } else if (isObj(src.profile)) {
      const p = src.profile;
      if (p.name != null) {
        const name = typeof p.name === "string" ? p.name.trim().slice(0, 16) : "";
        if (!name) errors.push('"profile.name" must be between 1 and 16 characters.');
        else clean.profile.name = name;
      }
      if (p.oshi != null) {
        if (typeof p.oshi !== "string" || KLP48.MEMBERS.indexOf(p.oshi) < 0) {
          errors.push('"profile.oshi" must be a KLP48 member or null.');
        } else {
          clean.profile.oshi = p.oshi;
        }
      }
    }

    if (src.stats != null && !isObj(src.stats)) {
      errors.push('"stats" must be an object.');
    } else if (isObj(src.stats) && src.stats.totalPlays != null) {
      if (typeof src.stats.totalPlays !== "number" || !isFinite(src.stats.totalPlays) || src.stats.totalPlays < 0) {
        errors.push('"stats.totalPlays" is invalid.');
      } else {
        clean.stats.totalPlays = clampInt(src.stats.totalPlays, 0, 1e6);
      }
    }

    if (errors.length) return { ok: false, errors: errors };

    data = clean;
    save();
    return {
      ok: true,
      summary: {
        points: clean.points,
        bestEntries: Object.keys(clean.bestScores).reduce(function (n, s) { return n + Object.keys(clean.bestScores[s]).length; }, 0),
        cards: Object.keys(clean.cards).length,
        dropped: dropped
      }
    };
  }

  load();

  return {
    get data() { return data; },
    load: load,
    save: save,
    entry: entry,
    recordResult: recordResult,
    earn: earn,
    spend: spend,
    exportJSON: exportJSON,
    importJSON: importJSON,
    points: function () { return data.points; }
  };
})();
