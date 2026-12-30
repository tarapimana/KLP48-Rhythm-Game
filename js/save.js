"use strict";
// BINTANG RITMA KLP48 — local save system.
// Progress lives in localStorage only (no cloud accounts). Schema is versioned
// so EXPORT/IMPORT progress can validate data before applying it (Phase 4).
window.KLP48 = window.KLP48 || {};

KLP48.Save = (function () {
  const KEY = "klp48-save-v1";

  function defaults() {
    return {
      version: 1,
      points: 0,        // wallet: earned from plays, first clears and daily packs
      diamonds: 0,      // premium currency: saves for premium packs and shop items
      gems: 0,          // green currency: trickled in by the daily login passport
      bestScores: {},   // { songId: { diff: { score, combo, accuracy, plays, cleared } } }
      cards: {},        // { cardId: copyCount }
      cardStars: {},    // { cardId: 0..5 } stars earned in the card studio
      cardLocks: {},    // { cardId: true } locked cards stay out of materials
      newCards: {},     // { cardId: true } freshly pulled cards until their detail is viewed
      profile: {
        name: "KLP48 FAN",
        nameSet: false, // first-run nickname step completed
        oshi: null,
        favoritePicked: false, // first-run favourite member screen shown once
        starterPackGiven: false, // free 20-card starter pack (two 10-card sessions) after picking the oshi
        decks: [[], [], [], [], []], // five 5-card unit deck slots
        activeDeck: 0
      }, // player name + favourite member
      // The mission board rotates daily. "base" snapshots the lifetime counters
      // when the day starts so progress only counts today's activity.
      missions: {
        day: "",
        claimed: {},
        base: { plays: 0, cards: 0, claims: 0 },
        best: 0
      },
      weekly: {
        week: "",
        claimed: {},
        base: { plays: 0, cards: 0, claims: 0 },
        best: 0
      },
      daily: { lastClaim: null, streak: 0, totalClaims: 0 },
      shop: { freeAt: 0, freeGreenAt: 0, dailyPtsAt: 0, dailyDmdAt: 0 }, // ms timestamps of the last free shop packs and daily gifts
      mailbox: { seq: 0, messages: [] }, // reward mail from daily bonus, missions and events
      settings: {
        noteSpeed: 5, vibration: true, audioOffset: 0,
        bgmVolume: 100, touchVolume: 100
      },
      stats: { totalPlays: 0, xp: 0 }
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

  // Card studio state only sticks to owned, known cards.
  function sanitizeStars(src, cards) {
    const out = {};
    if (!isObj(src)) return out;
    for (const id of Object.keys(src)) {
      if (!(cards[id] > 0)) continue;
      const n = Number(src[id]);
      if (!isFinite(n)) continue;
      const v = Math.max(0, Math.min(5, Math.floor(n)));
      if (v > 0) out[id] = v;
    }
    return out;
  }

  function sanitizeLocks(src, cards) {
    const out = {};
    if (!isObj(src)) return out;
    for (const id of Object.keys(src)) {
      if (src[id] === true && cards[id] > 0) out[id] = true;
    }
    return out;
  }

  // The NEW marker only sticks to owned, known cards.
  function sanitizeNew(src, cards) {
    const out = {};
    if (!isObj(src)) return out;
    for (const id of Object.keys(src)) {
      if (src[id] === true && cards[id] > 0) out[id] = true;
    }
    return out;
  }

  // Keeps only known, owned, de-duplicated card ids in five 5-card slots.
  function normalizeDecks(decks, cards) {
    const out = [];
    for (let i = 0; i < 5; i++) {
      const src = Array.isArray(decks) ? decks[i] : null;
      const slot = [];
      if (Array.isArray(src)) {
        for (const id of src) {
          if (typeof id !== "string" || slot.indexOf(id) >= 0) continue;
          if (KLP48.Cards && !KLP48.Cards.get(id)) continue;
          if (!cards || !(cards[id] > 0)) continue;
          slot.push(id);
          if (slot.length >= 5) break;
        }
      }
      out.push(slot);
    }
    return out;
  }

  // Mailbox entries are display + reward records. Unknown kinds, cards or
  // malformed entries are dropped so imported saves stay clean.
  function normalizeMailbox(src) {
    const out = { seq: 0, messages: [] };
    if (!isObj(src) || !Array.isArray(src.messages)) return out;
    for (const m of src.messages) {
      if (!isObj(m) || !safeKey(m.id) || typeof m.id !== "string") continue;
      if (["daily", "mission", "event"].indexOf(m.kind) < 0) continue;
      if (typeof m.title !== "string" || !m.title.trim()) continue;
      const points = typeof m.points === "number" && isFinite(m.points) && m.points > 0
        ? clampInt(m.points, 0, 1e9) : 0;
      const xp = typeof m.xp === "number" && isFinite(m.xp) && m.xp > 0
        ? clampInt(m.xp, 0, 1e9) : 0;
      const diamonds = typeof m.diamonds === "number" && isFinite(m.diamonds) && m.diamonds > 0
        ? clampInt(m.diamonds, 0, 1e9) : 0;
      const cardIds = [];
      if (Array.isArray(m.cardIds)) {
        for (const id of m.cardIds) {
          if (typeof id !== "string" || !KLP48.Cards || !KLP48.Cards.get(id)) continue;
          cardIds.push(id);
          if (cardIds.length >= 40) break;
        }
      }
      if (!points && !xp && !diamonds && !cardIds.length) continue;
      out.messages.push({
        id: m.id.slice(0, 64),
        kind: m.kind,
        title: m.title.slice(0, 80),
        body: typeof m.body === "string" ? m.body.slice(0, 240) : "",
        points: points,
        xp: xp,
        diamonds: diamonds,
        cardIds: cardIds,
        claimed: !!m.claimed,
        at: typeof m.at === "number" && isFinite(m.at) ? m.at : Date.now()
      });
      if (out.messages.length >= 100) break;
    }
    out.seq = out.messages.length;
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
          data.missions.base = Object.assign(defaults().missions.base, (parsed.missions && parsed.missions.base) || {});
          if (!isObj(data.missions.claimed)) data.missions.claimed = {};
          if (typeof data.missions.day !== "string") data.missions.day = "";
          if (typeof data.missions.best !== "number" || !isFinite(data.missions.best) || data.missions.best < 0) data.missions.best = 0;
          if (typeof data.stats.xp !== "number" || !isFinite(data.stats.xp) || data.stats.xp < 0) data.stats.xp = 0;
          data.weekly = Object.assign(defaults().weekly, parsed.weekly || {});
          data.weekly.base = Object.assign(defaults().weekly.base, (parsed.weekly && parsed.weekly.base) || {});
          if (!isObj(data.weekly.claimed)) data.weekly.claimed = {};
          if (typeof data.weekly.week !== "string") data.weekly.week = "";
          if (typeof data.weekly.best !== "number" || !isFinite(data.weekly.best) || data.weekly.best < 0) data.weekly.best = 0;
          // A save can name a member who is no longer on the roster.
          if (data.profile.oshi && KLP48.MEMBERS.indexOf(data.profile.oshi) < 0) data.profile.oshi = null;
          // Older saves predate the first-run favourite screen: anyone with
          // progress or a chosen oshi has already started playing.
          if (parsed.profile && parsed.profile.favoritePicked === undefined) {
            data.profile.favoritePicked = !!(parsed.profile.oshi ||
              (parsed.stats && parsed.stats.totalPlays > 0) ||
              (parsed.bestScores && Object.keys(parsed.bestScores).length > 0) ||
              (parsed.cards && Object.keys(parsed.cards).length > 0));
          }
          if (typeof data.profile.favoritePicked !== "boolean") data.profile.favoritePicked = false;
          if (!parsed.profile || parsed.profile.starterPackGiven === undefined) {
            data.profile.starterPackGiven = data.profile.favoritePicked;
          }
          if (typeof data.profile.starterPackGiven !== "boolean") data.profile.starterPackGiven = false;
          if (typeof data.profile.name !== "string" || !data.profile.name.trim()) data.profile.name = defaults().profile.name;
          // Saves from before the nickname step: anyone who renamed, picked an
          // oshi or already played has finished onboarding.
          if (!parsed.profile || parsed.profile.nameSet === undefined) {
            data.profile.nameSet = data.profile.favoritePicked ||
              data.profile.name !== defaults().profile.name ||
              (parsed.stats && parsed.stats.totalPlays > 0) ||
              (parsed.bestScores && Object.keys(parsed.bestScores).length > 0) ||
              (parsed.cards && Object.keys(parsed.cards).length > 0) ||
              (typeof parsed.points === "number" && parsed.points > 0);
          }
          if (typeof data.profile.nameSet !== "boolean") data.profile.nameSet = false;
          data.cards = parsed.cards && typeof parsed.cards === "object" ? knownCards(parsed.cards) : {};
          data.cardStars = sanitizeStars(parsed.cardStars, data.cards);
          data.cardLocks = sanitizeLocks(parsed.cardLocks, data.cards);
          data.newCards = sanitizeNew(parsed.newCards, data.cards);
          data.profile.decks = normalizeDecks(data.profile.decks, data.cards);
          data.profile.activeDeck = typeof data.profile.activeDeck === "number" && isFinite(data.profile.activeDeck) &&
            data.profile.activeDeck >= 0 && data.profile.activeDeck < 5 ? Math.floor(data.profile.activeDeck) : 0;
          data.bestScores = parsed.bestScores && typeof parsed.bestScores === "object" ? parsed.bestScores : {};
          // Saves from Phase 1/2 had no points wallet: seed it from best scores.
          if (typeof parsed.points !== "number") data.points = sumOfBest();
          if (typeof data.diamonds !== "number" || !isFinite(data.diamonds) || data.diamonds < 0) data.diamonds = 0;
          else data.diamonds = clampInt(data.diamonds, 0, 1e9);
          if (typeof data.gems !== "number" || !isFinite(data.gems) || data.gems < 0) data.gems = 0;
          else data.gems = clampInt(data.gems, 0, 1e9);
        }
      } else {
        migrateLegacy();
      }
    } catch (err) {
      data = defaults();
    }
    data.mailbox = normalizeMailbox(data.mailbox);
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

  /* ---------- daily mission window ---------- */

  // Local calendar day, e.g. "2026-12-12". The mission board is drawn per day.
  function dayKey(date) {
    const d = date || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function ownedCards() {
    let n = 0;
    for (const id in data.cards) if ((data.cards[id] || 0) > 0) n++;
    return n;
  }

  // Rolls the mission window over at the first touch of a new day: claims and
  // progress start empty, and today's counters are snapshotted.
  function missionsEnsureDay(now) {
    const m = data.missions;
    const today = dayKey(now);
    if (m.day !== today) {
      m.day = today;
      m.claimed = {};
      m.base = { plays: data.stats.totalPlays, cards: ownedCards(), claims: data.daily.totalClaims };
      m.best = 0;
      save();
    }
    return m;
  }

  // Monday-based calendar week key, e.g. "2026-12-21".
  function weekKey(date) {
    const d = date || new Date();
    const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const offset = (copy.getDay() + 6) % 7;
    copy.setDate(copy.getDate() - offset);
    return copy.getFullYear() + "-" + String(copy.getMonth() + 1).padStart(2, "0") + "-" + String(copy.getDate()).padStart(2, "0");
  }

  // Weekly board rolls over on Monday and snapshots the week's starting counters.
  function weeklyEnsureWeek(now) {
    const w = data.weekly;
    const key = weekKey(now);
    if (w.week !== key) {
      w.week = key;
      w.claimed = {};
      w.base = { plays: data.stats.totalPlays, cards: ownedCards(), claims: data.daily.totalClaims };
      w.best = 0;
      save();
    }
    return w;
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
    const missions = missionsEnsureDay();
    if ((result.score || 0) > missions.best) missions.best = result.score || 0;
    const weekly = weeklyEnsureWeek();
    if ((result.score || 0) > weekly.best) weekly.best = result.score || 0;
    save();
    return { isNewBest: isNewBest, firstClear: firstClear };
  }

  // Adds points to the wallet (plays, first clears, daily packs).
  function earn(amount) {
    data.points += Math.max(0, Math.round(amount || 0));
    save();
    return data.points;
  }

  // Fan XP from missions; fan level adds this to XP earned from plays, points
  // and cards.
  function earnXp(amount) {
    data.stats.xp = (data.stats.xp || 0) + Math.max(0, Math.round(amount || 0));
    save();
    return data.stats.xp;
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

  // Premium wallet: diamonds are reserved for premium packs and shop items.
  function earnDiamonds(amount) {
    data.diamonds += Math.max(0, Math.round(amount || 0));
    save();
    return data.diamonds;
  }

  function spendDiamonds(amount) {
    const cost = Math.max(0, Math.round(amount || 0));
    if (data.diamonds < cost) return false;
    data.diamonds -= cost;
    save();
    return true;
  }

  // Green currency: the daily login passport is its only source for now.
  function earnGems(amount) {
    data.gems += Math.max(0, Math.round(amount || 0));
    save();
    return data.gems;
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
    if (!isObj(src)) return { ok: false, errors: ["Not a BINTANG RITMA KLP48 progress file."] };

    const errors = [];
    const clean = defaults();
    let dropped = 0;

    if (typeof src.points !== "number" || !isFinite(src.points) || src.points < 0) {
      errors.push('"points" must be a non-negative number.');
    } else {
      clean.points = clampInt(src.points, 0, 1e9);
    }

    if (src.diamonds != null) {
      if (typeof src.diamonds !== "number" || !isFinite(src.diamonds) || src.diamonds < 0) {
        errors.push('"diamonds" must be a non-negative number.');
      } else {
        clean.diamonds = clampInt(src.diamonds, 0, 1e9);
      }
    }

    if (src.gems != null) {
      if (typeof src.gems !== "number" || !isFinite(src.gems) || src.gems < 0) {
        errors.push('"gems" must be a non-negative number.');
      } else {
        clean.gems = clampInt(src.gems, 0, 1e9);
      }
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

    if (src.cardStars != null && !isObj(src.cardStars)) {
      errors.push('"cardStars" must be an object.');
    } else if (isObj(src.cardStars)) {
      for (const id of Object.keys(src.cardStars)) {
        const v = src.cardStars[id];
        if (!safeKey(id)) { errors.push('"cardStars" contains an invalid card id.'); continue; }
        if (typeof v !== "number" || !isFinite(v) || v < 0 || v > 5 || Math.floor(v) !== v) {
          errors.push('"cardStars" contains an invalid star level.'); continue;
        }
        if (v > 0 && clean.cards[id]) clean.cardStars[id] = v;
      }
    }

    if (src.cardLocks != null && !isObj(src.cardLocks)) {
      errors.push('"cardLocks" must be an object.');
    } else if (isObj(src.cardLocks)) {
      for (const id of Object.keys(src.cardLocks)) {
        if (!safeKey(id) || typeof src.cardLocks[id] !== "boolean") {
          errors.push('"cardLocks" contains an invalid entry.'); continue;
        }
        if (src.cardLocks[id] && clean.cards[id]) clean.cardLocks[id] = true;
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
      ["bgmVolume", "touchVolume"].forEach(function (key) {
        if (s[key] == null) return;
        if (typeof s[key] !== "number" || !isFinite(s[key])) errors.push('"settings.' + key + '" must be a number.');
        else clean.settings[key] = clampInt(s[key], 0, 100);
      });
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
    } else if (isObj(src.shop)) {
      if (src.shop.freeAt != null) {
        if (typeof src.shop.freeAt !== "number" || !isFinite(src.shop.freeAt) || src.shop.freeAt < 0) {
          errors.push('"shop.freeAt" is invalid.');
        } else {
          clean.shop.freeAt = clampInt(src.shop.freeAt, 0, Date.now() + 864e5);
        }
      }
      if (src.shop.freeGreenAt != null) {
        if (typeof src.shop.freeGreenAt !== "number" || !isFinite(src.shop.freeGreenAt) || src.shop.freeGreenAt < 0) {
          errors.push('"shop.freeGreenAt" is invalid.');
        } else {
          clean.shop.freeGreenAt = clampInt(src.shop.freeGreenAt, 0, Date.now() + 864e5);
        }
      }
      if (src.shop.dailyPtsAt != null) {
        if (typeof src.shop.dailyPtsAt !== "number" || !isFinite(src.shop.dailyPtsAt) || src.shop.dailyPtsAt < 0) {
          errors.push('"shop.dailyPtsAt" is invalid.');
        } else {
          clean.shop.dailyPtsAt = clampInt(src.shop.dailyPtsAt, 0, Date.now() + 864e5);
        }
      }
      if (src.shop.dailyDmdAt != null) {
        if (typeof src.shop.dailyDmdAt !== "number" || !isFinite(src.shop.dailyDmdAt) || src.shop.dailyDmdAt < 0) {
          errors.push('"shop.dailyDmdAt" is invalid.');
        } else {
          clean.shop.dailyDmdAt = clampInt(src.shop.dailyDmdAt, 0, Date.now() + 864e5);
        }
      }
    }

    if (src.missions != null && !isObj(src.missions)) {
      errors.push('"missions" must be an object.');
    } else if (isObj(src.missions)) {
      const m = src.missions;
      if (m.day != null) {
        if (typeof m.day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(m.day)) errors.push('"missions.day" is invalid.');
        else clean.missions.day = m.day;
      }
      if (m.best != null) {
        if (typeof m.best !== "number" || !isFinite(m.best) || m.best < 0) errors.push('"missions.best" is invalid.');
        else clean.missions.best = clampInt(m.best, 0, 1e9);
      }
      if (m.base != null) {
        if (!isObj(m.base)) errors.push('"missions.base" must be an object.');
        else {
          for (const key of ["plays", "cards", "claims"]) {
            const v = m.base[key];
            if (v == null) continue;
            if (typeof v !== "number" || !isFinite(v) || v < 0) errors.push('"missions.base.' + key + '" is invalid.');
            else clean.missions.base[key] = clampInt(v, 0, 1e9);
          }
        }
      }
      if (m.claimed != null) {
        if (!isObj(m.claimed)) {
          errors.push('"missions.claimed" must be an object.');
        } else {
          for (const id of Object.keys(m.claimed)) {
            if (!safeKey(id) || !(KLP48.MISSIONS || []).some(function (mission) { return mission.id === id; })) {
              errors.push('"missions.claimed" contains an unknown mission.');
              continue;
            }
            if (m.claimed[id]) clean.missions.claimed[id] = true;
          }
        }
      }
    }

    if (src.weekly != null && !isObj(src.weekly)) {
      errors.push('"weekly" must be an object.');
    } else if (isObj(src.weekly)) {
      const w = src.weekly;
      if (w.week != null) {
        if (typeof w.week !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(w.week)) errors.push('"weekly.week" is invalid.');
        else clean.weekly.week = w.week;
      }
      if (w.best != null) {
        if (typeof w.best !== "number" || !isFinite(w.best) || w.best < 0) errors.push('"weekly.best" is invalid.');
        else clean.weekly.best = clampInt(w.best, 0, 1e9);
      }
      if (w.base != null) {
        if (!isObj(w.base)) errors.push('"weekly.base" must be an object.');
        else {
          for (const key of ["plays", "cards", "claims"]) {
            const v = w.base[key];
            if (v == null) continue;
            if (typeof v !== "number" || !isFinite(v) || v < 0) errors.push('"weekly.base.' + key + '" is invalid.');
            else clean.weekly.base[key] = clampInt(v, 0, 1e9);
          }
        }
      }
      if (w.claimed != null) {
        if (!isObj(w.claimed)) {
          errors.push('"weekly.claimed" must be an object.');
        } else {
          for (const id of Object.keys(w.claimed)) {
            if (!safeKey(id) || !(KLP48.MISSIONS || []).some(function (mission) { return mission.id === id; })) {
              errors.push('"weekly.claimed" contains an unknown mission.');
              continue;
            }
            if (w.claimed[id]) clean.weekly.claimed[id] = true;
          }
        }
      }
    }

    if (src.mailbox != null && !isObj(src.mailbox)) {
      errors.push('"mailbox" must be an object.');
    } else if (isObj(src.mailbox)) {
      clean.mailbox = normalizeMailbox(src.mailbox);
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
      if (p.favoritePicked != null) {
        if (typeof p.favoritePicked !== "boolean") errors.push('"profile.favoritePicked" must be true or false.');
        else clean.profile.favoritePicked = p.favoritePicked;
      } else {
        clean.profile.favoritePicked = !!(p.oshi || clean.points > 0 || Object.keys(clean.bestScores).length > 0 || Object.keys(clean.cards).length > 0);
      }
      if (p.starterPackGiven != null) {
        if (typeof p.starterPackGiven !== "boolean") errors.push('"profile.starterPackGiven" must be true or false.');
        else clean.profile.starterPackGiven = p.starterPackGiven;
      } else {
        clean.profile.starterPackGiven = clean.profile.favoritePicked;
      }
      if (p.nameSet != null) {
        if (typeof p.nameSet !== "boolean") errors.push('"profile.nameSet" must be true or false.');
        else clean.profile.nameSet = p.nameSet;
      } else {
        clean.profile.nameSet = clean.profile.favoritePicked ||
          clean.profile.name !== defaults().profile.name ||
          clean.points > 0 ||
          Object.keys(clean.bestScores).length > 0 ||
          Object.keys(clean.cards).length > 0;
      }
      if (p.decks != null) {
        if (!Array.isArray(p.decks)) {
          errors.push('"profile.decks" must be an array of unit slots.');
        } else {
          clean.profile.decks = normalizeDecks(p.decks, clean.cards);
        }
      }
      if (p.activeDeck != null) {
        if (typeof p.activeDeck !== "number" || !isFinite(p.activeDeck) || p.activeDeck < 0 || p.activeDeck > 4) {
          errors.push('"profile.activeDeck" must be between 0 and 4.');
        } else {
          clean.profile.activeDeck = Math.floor(p.activeDeck);
        }
      }
    }

    if (src.stats != null && !isObj(src.stats)) {
      errors.push('"stats" must be an object.');
    } else if (isObj(src.stats)) {
      if (src.stats.totalPlays != null) {
        if (typeof src.stats.totalPlays !== "number" || !isFinite(src.stats.totalPlays) || src.stats.totalPlays < 0) {
          errors.push('"stats.totalPlays" is invalid.');
        } else {
          clean.stats.totalPlays = clampInt(src.stats.totalPlays, 0, 1e6);
        }
      }
      if (src.stats.xp != null) {
        if (typeof src.stats.xp !== "number" || !isFinite(src.stats.xp) || src.stats.xp < 0) {
          errors.push('"stats.xp" is invalid.');
        } else {
          clean.stats.xp = clampInt(src.stats.xp, 0, 1e9);
        }
      }
    }

    if (errors.length) return { ok: false, errors: errors };

    data = clean;
    save();
    return {
      ok: true,
      summary: {
        points: clean.points,
        diamonds: clean.diamonds,
        gems: clean.gems,
        bestEntries: Object.keys(clean.bestScores).reduce(function (n, s) { return n + Object.keys(clean.bestScores[s]).length; }, 0),
        cards: Object.keys(clean.cards).length,
        dropped: dropped
      }
    };
  }

  // 0..1 multiplier for a saved volume slider (music / bgm / hit / touch).
  function volume(key) {
    const s = data.settings || {};
    const v = Number(s[key + "Volume"]);
    return Math.max(0, Math.min(100, isFinite(v) ? v : 100)) / 100;
  }

  load();

  return {
    volume: volume,
    get data() { return data; },
    load: load,
    save: save,
    entry: entry,
    recordResult: recordResult,
    missionsEnsureDay: missionsEnsureDay,
    weeklyEnsureWeek: weeklyEnsureWeek,
    dayKey: dayKey,
    weekKey: weekKey,
    earn: earn,
    earnXp: earnXp,
    spend: spend,
    earnDiamonds: earnDiamonds,
    spendDiamonds: spendDiamonds,
    earnGems: earnGems,
    exportJSON: exportJSON,
    importJSON: importJSON,
    points: function () { return data.points; },
    diamonds: function () { return data.diamonds; },
    gems: function () { return data.gems; },
    xp: function () { return data.stats.xp || 0; }
  };
})();
