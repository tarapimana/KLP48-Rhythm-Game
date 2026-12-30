"use strict";
// BINTANG RITMA KLP48 — card collection data and logic.
// Card data is kept fully separate from song data. The pool below is fixed
// content (assembled from member + rarity definitions), not random generation;
// only pack opening picks randomly from the pool.
window.KLP48 = window.KLP48 || {};

KLP48.Cards = (function () {
  // Tier ladder, low to high. Free packs lean hard on the bottom tiers; paid
  // packs roll the same ladder with better odds, and shop packs can set a
  // floor. Every pack walks this order, so collecting climbs C -> SSR.
  const RARITY_ORDER = ["C", "B", "A", "R", "SR", "SSR"];
  const RARITIES = {
    C:   { id: "C",   label: "COMMON",       stars: 0, color: "#8fa3b8", weight: 7,  appeal: [10, 39] },
    B:   { id: "B",   label: "UNCOMMON",     stars: 1, color: "#3f9a72", weight: 10, appeal: [40, 69] },
    A:   { id: "A",   label: "ADVANCED",     stars: 2, color: "#7a63b8", weight: 8,  appeal: [70, 99] },
    R:   { id: "R",   label: "RARE",         stars: 3, color: "#1f7ac2", weight: 45, appeal: [100, 199] },
    SR:  { id: "SR",  label: "SUPER RARE",   stars: 4, color: "#b07f14", weight: 25, appeal: [300, 399] },
    SSR: { id: "SSR", label: "SPECIAL RARE", stars: 5, color: "#e03564", weight: 5,  appeal: [500, 599] }
  };
  // Free pack odds: the daily pack, missions, the starter pack and both free
  // shop packs. Bottom tiers (C, B, A) dominate heavily and high tiers
  // (R, SR, SSR) are rare — SSR stays a 1 in 100 dream. Paid shop packs fall
  // back to the RARITIES weights above, which stay R-heavy with a floor option
  // for the guaranteed mega pack.
  const STARTER_WEIGHTS = { C: 60, B: 25, A: 10, R: 3, SR: 1, SSR: 1 };
  // Free pack categories: 2nd generation "Kerana Ku Suka" and 1st generation
  // "Green Flash". Both are obtained for free through the starter pack, daily
  // packs and missions; the shop's daily free pack draws from Kerana Ku Suka.
  const FREE_CATEGORY = "Kerana Ku Suka";
  const FREE_CATEGORIES = [FREE_CATEGORY, "Green Flash"];

  // Per-member card theme: generation (from the "Member Kabesha" photo set
  // folder structure), monogram colors + flavour line. Original text.
  const MEMBER_THEMES = {
    "Aisha":    { gen: "2nd Generation", colors: ["#e5a061", "#6e4520"], flavor: "Bright spark who lights up the room." },
    "Alice":    { gen: "2nd Generation", colors: ["#e5b061", "#6e4f20"], flavor: "Curious heart falling into new songs." },
    "Diva":     { gen: "2nd Generation", colors: ["#e5618b", "#6e2039"], flavor: "Born for the spotlight, never blinks." },
    "Hana":     { gen: "2nd Generation", colors: ["#61a8e5", "#204a6e"], flavor: "Gentle petals hiding powerhouse vocals." },
    "Isabel":   { gen: "2nd Generation", colors: ["#a261e5", "#47206e"], flavor: "Mystery eyes, meticulous footwork." },
    "Joo":      { gen: "2nd Generation", colors: ["#61e5a7", "#206e4a"], flavor: "Playful energy that never runs out." },
    "Kei":      { gen: "2nd Generation", colors: ["#e58461", "#6e3520"], flavor: "Sharp moves, softer than she looks." },
    "Maia":     { gen: "2nd Generation", colors: ["#e56161", "#6e2020"], flavor: "Stardust follows her footwork." },
    "Mashiro":  { gen: "2nd Generation", colors: ["#e59761", "#6e4020"], flavor: "A pocket-sized burst of energy." },
    "Sharleez": { gen: "2nd Generation", colors: ["#e5617e", "#6e2031"], flavor: "Confidence in steps, kindness in notes." },
    "Shu Zhen": { gen: "2nd Generation", colors: ["#6178e5", "#202e6e"], flavor: "Quiet focus, then the stage explodes." },
    "Tara":     { gen: "2nd Generation", colors: ["#e5c961", "#6e5e20"], flavor: "The wild card of every performance." },
    "Amanda":   { gen: "Graduated",      colors: ["#61d9e5", "#20676e"], flavor: "Sunshine pressed between the notes." },
    "Ann Drea": { gen: "Graduated",      colors: ["#61e5e2", "#206e6c"], flavor: "A dreamer who never drops the rhythm." },
    "Devi":     { gen: "Graduated",      colors: ["#61e5d3", "#206e63"], flavor: "Turns every stage into a celebration." },
    "Hillary":  { gen: "Graduated",      colors: ["#61e5c4", "#206e5b"], flavor: "Cool waves in a summer melody." },
    "Khalies":  { gen: "Graduated",      colors: ["#61e5b9", "#206e54"], flavor: "Sweet voice, sharper choreography." },
    "Salwa":    { gen: "Graduated",      colors: ["#61e5a5", "#206e48"], flavor: "Quiet sparkle, unstoppable groove." },
    "Tiffany":  { gen: "Graduated",      colors: ["#61e5a3", "#206e47"], flavor: "Golden hour in human form." },
    "Yishyan":  { gen: "Graduated",      colors: ["#61e589", "#206e37"], flavor: "Graceful leader of every beat." }
  };

  // Card artwork: the member portrait from the photo set, shared across the
  // member's rarities (rarity styling comes from the frame and glow).
  const ART_DIR = "assets/cards/members/";

  // Deterministic appeal per card (no randomness in the pool itself).
  function appealOf(rarity, memberIndex) {
    const range = RARITIES[rarity].appeal;
    return range[0] + ((memberIndex * 37 + rarity.length * 53) % (range[1] - range[0] + 1));
  }

  function slug(name) {
    return name.toLowerCase().replace(/[^a-z]+/g, "-");
  }

  // Fixed pool: every member x every rarity.
  const POOL = [];
  KLP48.MEMBERS.forEach(function (member, i) {
    RARITY_ORDER.forEach(function (rarity) {
      const theme = MEMBER_THEMES[member] || { gen: "2nd Generation", colors: ["#8be7d2", "#2b6f77"], flavor: "" };
      POOL.push({
        id: slug(member) + "-" + rarity.toLowerCase(),
        name: member,
        gen: theme.gen,
        category: theme.gen === "2nd Generation" ? FREE_CATEGORY : FREE_CATEGORIES[1],
        rarity: rarity,
        art: ART_DIR + slug(member) + ".webp",
        colors: theme.colors,
        flavor: theme.flavor,
        appeal: appealOf(rarity, i)
      });
    });
  });

  // Free pack pools: FREE_POOL covers both free categories for the starter
  // pack, daily packs and missions; KERANA_POOL and GREEN_POOL feed the
  // two daily shop free packs.
  const FREE_POOL = POOL.filter(function (c) { return FREE_CATEGORIES.indexOf(c.category) >= 0; });
  const KERANA_POOL = POOL.filter(function (c) { return c.category === FREE_CATEGORY; });
  const GREEN_POOL = POOL.filter(function (c) { return c.category === FREE_CATEGORIES[1]; });

  function get(id) {
    return POOL.find(function (c) { return c.id === id; }) || null;
  }

  function owned(id) {
    return KLP48.Save.data.cards[id] || 0;
  }

  // Freshly pulled cards keep a NEW marker until their detail is opened once.
  function isNew(id) {
    return !!(KLP48.Save.data.newCards && KLP48.Save.data.newCards[id]) && owned(id) > 0;
  }

  function markSeen(id) {
    if (!isNew(id)) return false;
    delete KLP48.Save.data.newCards[id];
    KLP48.Save.save();
    return true;
  }

  function markNew(id) {
    const newCards = KLP48.Save.data.newCards || (KLP48.Save.data.newCards = {});
    newCards[id] = true;
  }

  function pickWeightedRarity(weights) {
    const roll = Math.random() * 100;
    let acc = 0;
    for (const key of RARITY_ORDER) {
      acc += weights ? (weights[key] || 0) : RARITIES[key].weight;
      if (roll < acc) return key;
    }
    return RARITY_ORDER[RARITY_ORDER.length - 1];
  }

  // Rarity roll that never returns anything below `min` (used by the shop's
  // guaranteed packs): keep rolling the normal odds until the floor is met.
  function pickRarityAtLeast(min, weights) {
    const floor = Math.max(0, RARITY_ORDER.indexOf(min));
    let rarity = pickWeightedRarity(weights);
    let guard = 0;
    while (RARITY_ORDER.indexOf(rarity) < floor && guard++ < 200) rarity = pickWeightedRarity(weights);
    return RARITY_ORDER.indexOf(rarity) < floor ? RARITY_ORDER[floor] : rarity;
  }

  // Cards at SR and above carry the extra bows, sparkles and foil sweep.
  function isHigh(rarity) {
    return RARITY_ORDER.indexOf(rarity) >= RARITY_ORDER.indexOf("SR");
  }

  // Grants one random card (rarity-weighted) and records ownership. Passing a
  // shared `taken` object keeps a pack varied: no repeated member inside the
  // same draw batch, and no identical member + rarity card twice.
  function grantRandom(minRarity, weights, pool, taken) {
    const source = pool || POOL;
    const rarity = minRarity ? pickRarityAtLeast(minRarity, weights) : pickWeightedRarity(weights);
    const usedIds = taken && taken.ids ? taken.ids : {};
    const usedNames = taken && taken.members ? taken.members : {};
    let candidates = source.filter(function (c) {
      return c.rarity === rarity && !usedIds[c.id] && !usedNames[c.name];
    });
    if (!candidates.length && taken) {
      candidates = source.filter(function (c) { return c.rarity === rarity && !usedIds[c.id]; });
    }
    if (!candidates.length) candidates = source.filter(function (c) { return c.rarity === rarity; });
    if (!candidates.length) candidates = source;
    const card = candidates[Math.floor(Math.random() * candidates.length)];
    if (taken) {
      if (!taken.ids) taken.ids = {};
      if (!taken.members) taken.members = {};
      taken.ids[card.id] = true;
      taken.members[card.name] = true;
    }
    const isNew = owned(card.id) === 0;
    KLP48.Save.data.cards[card.id] = owned(card.id) + 1;
    if (isNew) markNew(card.id);
    KLP48.Save.save();
    return { card: card, isNew: isNew };
  }

  // Opens a shop pack: `count` cards, with the first one at least `minRarity`.
  function openPack(count, minRarity, weights, pool) {
    const cards = [];
    const taken = {};
    for (let i = 0; i < count; i++) {
      cards.push(grantRandom(i === 0 ? minRarity : null, weights, pool, taken));
    }
    return cards;
  }

  /* ---------- daily rewards ---------- */

  function dateStr(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function todayStr() {
    return dateStr(new Date());
  }

  function yesterdayStr() {
    return dateStr(new Date(Date.now() - 86400000));
  }

  function canClaim() {
    return KLP48.Save.data.daily.lastClaim !== todayStr();
  }

  function timeUntilNextClaim() {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const s = Math.max(0, Math.floor((next - now) / 1000));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  /* ---------- daily passport reward schedule (the single source of truth) ---------- */

  // Base points curve, day 1 -> day 30 (100 up to 300).
  function dailyPoints(day) {
    return 100 + Math.min((day - 1) * 10, 200);
  }

  // Big bonus stamped on the passport at these streak days. Also shown on the
  // milestone strip below the board.
  const DAILY_MILESTONES = {
    5: { type: "points", amount: 5000 },
    10: { type: "gems", amount: 200 },
    15: { type: "diamonds", amount: 300 },
    20: { type: "gems", amount: 500 },
    25: { type: "sr", amount: 1 }
  };

  // Full reward granted for a given passport day. The board cells and the claim
  // both read this, so every number shown is a number actually granted.
  function dailyReward(day) {
    day = day < 1 ? 1 : day > 30 ? 30 : Math.floor(day);
    const r = { day: day, points: dailyPoints(day), gems: 0, diamonds: 0, cards: 3, sr: 0, milestone: null };
    // Sprinkle the secondary currencies so the passport reads as a real mix.
    if (day % 7 === 3) r.gems = 8 + Math.floor(day / 7) * 4;      // 3, 10, 17, 24
    if (day % 7 === 6) r.diamonds = 12 + Math.floor(day / 7) * 6; // 6, 13, 20, 27
    if (day === 30) r.sr = 1;
    const m = DAILY_MILESTONES[day];
    if (m) {
      r.milestone = { type: m.type, amount: m.amount };
      if (m.type === "points") r.points += m.amount;
      else if (m.type === "gems") r.gems += m.amount;
      else if (m.type === "diamonds") r.diamonds += m.amount;
      else if (m.type === "sr") { r.sr += m.amount; r.cards = 5; }
    }
    return r;
  }

  // Which single reward a board cell highlights, in priority order.
  function dailyFeatured(r) {
    if (r.sr > 0) return { kind: "sr", amount: r.sr };
    if (r.milestone && (r.milestone.type === "gems" || r.milestone.type === "diamonds")) {
      return { kind: r.milestone.type, amount: r.milestone.amount };
    }
    if (r.diamonds > 0) return { kind: "diamonds", amount: r.diamonds };
    if (r.gems > 0) return { kind: "gems", amount: r.gems };
    return { kind: "points", amount: r.points };
  }

  // Claims the daily passport for the next streak day: points plus the day's
  // gems / diamonds / card pack / guaranteed SR, and any milestone bonus.
  function claimDaily() {
    if (!canClaim()) return { ok: false };

    const daily = KLP48.Save.data.daily;
    const streak = daily.lastClaim === yesterdayStr() ? daily.streak + 1 : 1;
    const reward = dailyReward(Math.min(streak, 30));

    daily.lastClaim = todayStr();
    daily.streak = streak;
    daily.totalClaims += 1;
    KLP48.Save.data.points += reward.points;
    if (reward.gems) KLP48.Save.data.gems = (KLP48.Save.data.gems || 0) + reward.gems;
    if (reward.diamonds) KLP48.Save.data.diamonds = (KLP48.Save.data.diamonds || 0) + reward.diamonds;
    KLP48.Save.save();

    const taken = {};
    const cards = [];
    for (let i = 0; i < reward.cards; i++) {
      cards.push(grantRandom(null, STARTER_WEIGHTS, FREE_POOL, taken));
    }
    // Guaranteed high-tier card on the milestone / final passport days.
    for (let s = 0; s < reward.sr; s++) {
      cards.push(grantRandom("SR", null, POOL, taken));
    }

    return {
      ok: true, day: reward.day, streak: streak,
      points: reward.points, gems: reward.gems, diamonds: reward.diamonds,
      sr: reward.sr, milestone: reward.milestone, cards: cards
    };
  }

  /* ---------- card studio: stars and tier evolution ---------- */

  // Every owned card climbs five stars in the card studio; a five-star card
  // can then evolve one copy into the next tier of the same member.
  const MAX_STARS = 5;
  // One power-up step costs points by tier. The spare copies it burns grow
  // with the star level (1 for the first star, 5 for the last).
  const POWER_UP_COST = { C: 60, B: 80, A: 100, R: 150, SR: 200, SSR: 250 };
  const TIER_UP_COST = { C: 120, B: 160, A: 200, R: 300, SR: 400 };

  function starsOf(id) {
    const stars = KLP48.Save.data.cardStars && KLP48.Save.data.cardStars[id];
    return typeof stars === "number" && stars >= 0 && stars <= MAX_STARS ? Math.floor(stars) : 0;
  }

  function lockedOf(id) {
    return !!(KLP48.Save.data.cardLocks && KLP48.Save.data.cardLocks[id]);
  }

  function setLocked(id, on) {
    if (!get(id) || owned(id) === 0) return false;
    const locks = KLP48.Save.data.cardLocks || (KLP48.Save.data.cardLocks = {});
    if (on) locks[id] = true; else delete locks[id];
    KLP48.Save.save();
    return lockedOf(id);
  }

  // Spare copies are duplicates beyond the first: the first copy is the card
  // itself and is never spent as material.
  function spareOf(id) {
    return Math.max(0, owned(id) - 1);
  }

  function nextRarity(rarity) {
    const i = RARITY_ORDER.indexOf(rarity);
    return i >= 0 && i < RARITY_ORDER.length - 1 ? RARITY_ORDER[i + 1] : null;
  }

  function nextTierCard(card) {
    const next = card && nextRarity(card.rarity);
    return next ? get(slug(card.name) + "-" + next.toLowerCase()) : null;
  }

  // One star step: points cost and spare copies needed to go from `stars` to
  // `stars + 1`; a five-star card needs nothing more.
  function starStep(rarity, stars) {
    if (stars >= MAX_STARS) return { needed: 0, cost: 0 };
    return { needed: stars + 1, cost: POWER_UP_COST[rarity] || 0 };
  }

  function tierUpInfo(card) {
    if (!card) return null;
    const next = nextTierCard(card);
    return {
      next: next,
      label: next ? next.rarity : null,
      cost: next ? (TIER_UP_COST[card.rarity] || 0) : 0,
      ready: !!next && starsOf(card.id) >= MAX_STARS
    };
  }

  // Burns the slotted spare copies (one id per copy, same tier, unlocked) and
  // raises the card's star by one.
  function powerUp(id, materialIds) {
    const card = get(id);
    if (!card) return { ok: false, error: "card" };
    if (!(owned(id) > 0)) return { ok: false, error: "unowned" };
    const stars = starsOf(id);
    const step = starStep(card.rarity, stars);
    if (!step.needed) return { ok: false, error: "max" };
    const list = Array.isArray(materialIds) ? materialIds : [];
    if (list.length !== step.needed) return { ok: false, error: "materials" };
    const used = {};
    for (const mid of list) {
      const m = get(mid);
      if (!m || m.rarity !== card.rarity) return { ok: false, error: "materials" };
      if (lockedOf(mid)) return { ok: false, error: "locked" };
      used[mid] = (used[mid] || 0) + 1;
      if (used[mid] > spareOf(mid)) return { ok: false, error: "materials" };
    }
    if (!KLP48.Save.spend(step.cost)) return { ok: false, error: "points" };
    for (const mid in used) {
      KLP48.Save.data.cards[mid] = owned(mid) - used[mid];
      if (KLP48.Save.data.cards[mid] <= 0) delete KLP48.Save.data.cards[mid];
    }
    KLP48.Save.data.cardStars[id] = stars + 1;
    KLP48.Save.save();
    return { ok: true, stars: stars + 1 };
  }

  // Tier evolution: a five-star card turns one copy into the next tier card of
  // the same member. The evolved copy starts at zero stars.
  function evolveTier(id) {
    const card = get(id);
    if (!card) return { ok: false, error: "card" };
    if (!(owned(id) > 0)) return { ok: false, error: "unowned" };
    if (starsOf(id) < MAX_STARS) return { ok: false, error: "stars" };
    const next = nextTierCard(card);
    if (!next) return { ok: false, error: "max-tier" };
    const cost = TIER_UP_COST[card.rarity] || 0;
    if (!KLP48.Save.spend(cost)) return { ok: false, error: "points" };
    const wasOwned = owned(next.id) > 0;
    KLP48.Save.data.cards[id] = owned(id) - 1;
    if (KLP48.Save.data.cards[id] <= 0) delete KLP48.Save.data.cards[id];
    KLP48.Save.data.cards[next.id] = owned(next.id) + 1;
    if (!wasOwned) markNew(next.id);
    const stars = KLP48.Save.data.cardStars || (KLP48.Save.data.cardStars = {});
    delete stars[id];
    if (!wasOwned) delete stars[next.id];
    // Unit decks still holding the vanished copy swap to the evolved card.
    const prof = KLP48.Save.data.profile;
    if (prof && Array.isArray(prof.decks) && !(owned(id) > 0)) {
      for (const deck of prof.decks) {
        if (!Array.isArray(deck)) continue;
        const at = deck.indexOf(id);
        if (at < 0) continue;
        if (deck.indexOf(next.id) < 0) deck[at] = next.id;
        else deck.splice(at, 1);
      }
    }
    KLP48.Save.save();
    return { ok: true, card: next };
  }

  // Stage-unit deck totals. Every 100 appeal across the equipped unit adds
  // +1% to the rhythm score multiplier; the game reads the same helpers.
  function deckTotalAppeal(ids) {
    if (!Array.isArray(ids)) return 0;
    let total = 0;
    ids.slice(0, 5).forEach(function (id) {
      const card = get(id);
      if (card) total += card.appeal;
    });
    return total;
  }

  function deckBonusPercent(ids) {
    return Math.round(deckTotalAppeal(ids) / 100);
  }

  return {
    RARITIES: RARITIES,
    RARITY_ORDER: RARITY_ORDER,
    STARTER_WEIGHTS: STARTER_WEIGHTS,
    FREE_CATEGORY: FREE_CATEGORY,
    FREE_CATEGORIES: FREE_CATEGORIES,
    POOL: POOL,
    FREE_POOL: FREE_POOL,
    KERANA_POOL: KERANA_POOL,
    GREEN_POOL: GREEN_POOL,
    get: get,
    owned: owned,
    isNew: isNew,
    markSeen: markSeen,
    markNew: markNew,
    grantRandom: grantRandom,
    openPack: openPack,
    isHigh: isHigh,
    canClaim: canClaim,
    todayStr: todayStr,
    yesterdayStr: yesterdayStr,
    claimDaily: claimDaily,
    dailyPoints: dailyPoints,
    dailyReward: dailyReward,
    dailyFeatured: dailyFeatured,
    DAILY_MILESTONES: DAILY_MILESTONES,
    timeUntilNextClaim: timeUntilNextClaim,
    deckTotalAppeal: deckTotalAppeal,
    deckBonusPercent: deckBonusPercent,
    MAX_STARS: MAX_STARS,
    POWER_UP_COST: POWER_UP_COST,
    TIER_UP_COST: TIER_UP_COST,
    starsOf: starsOf,
    lockedOf: lockedOf,
    setLocked: setLocked,
    spareOf: spareOf,
    nextRarity: nextRarity,
    nextTierCard: nextTierCard,
    starStep: starStep,
    tierUpInfo: tierUpInfo,
    powerUp: powerUp,
    evolveTier: evolveTier
  };
})();
