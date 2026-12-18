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
  // shop packs. Bottom tiers dominate, SSR is a 1 in 100 dream. Paid shop packs
  // fall back to the RARITIES weights above, which stay R-heavy with a floor
  // option for the guaranteed mega pack.
  const STARTER_WEIGHTS = { C: 46, B: 26, A: 16, R: 8, SR: 3, SSR: 1 };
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

  // Grants one random card (rarity-weighted) and records ownership.
  function grantRandom(minRarity, weights, pool) {
    const source = pool || POOL;
    const rarity = minRarity ? pickRarityAtLeast(minRarity, weights) : pickWeightedRarity(weights);
    const candidates = source.filter(function (c) { return c.rarity === rarity; });
    const card = candidates[Math.floor(Math.random() * candidates.length)];
    const isNew = owned(card.id) === 0;
    KLP48.Save.data.cards[card.id] = owned(card.id) + 1;
    KLP48.Save.save();
    return { card: card, isNew: isNew };
  }

  // Opens a shop pack: `count` cards, with the first one at least `minRarity`.
  function openPack(count, minRarity, weights, pool) {
    const cards = [];
    for (let i = 0; i < count; i++) {
      cards.push(grantRandom(i === 0 ? minRarity : null, weights, pool));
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

  // Claims the daily pack: points (streak-scaled) + 3 cards.
  function claimDaily() {
    if (!canClaim()) return { ok: false };

    const daily = KLP48.Save.data.daily;
    const streak = daily.lastClaim === yesterdayStr() ? daily.streak + 1 : 1;
    const points = 50 + Math.min((streak - 1) * 10, 60);

    daily.lastClaim = todayStr();
    daily.streak = streak;
    daily.totalClaims += 1;
    KLP48.Save.data.points += points;
    KLP48.Save.save();

    const cards = [
      grantRandom(null, STARTER_WEIGHTS, FREE_POOL),
      grantRandom(null, STARTER_WEIGHTS, FREE_POOL),
      grantRandom(null, STARTER_WEIGHTS, FREE_POOL)
    ];
    return { ok: true, points: points, streak: streak, cards: cards };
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
    grantRandom: grantRandom,
    openPack: openPack,
    isHigh: isHigh,
    canClaim: canClaim,
    todayStr: todayStr,
    yesterdayStr: yesterdayStr,
    claimDaily: claimDaily,
    timeUntilNextClaim: timeUntilNextClaim,
    deckTotalAppeal: deckTotalAppeal,
    deckBonusPercent: deckBonusPercent
  };
})();
