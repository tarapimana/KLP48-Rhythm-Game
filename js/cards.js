"use strict";
// SUPERSTAR KLP48 — card collection data and logic.
// Card data is kept fully separate from song data. The pool below is fixed
// content (assembled from member + rarity definitions), not random generation;
// only pack opening picks randomly from the pool.
window.KLP48 = window.KLP48 || {};

KLP48.Cards = (function () {
  const RARITIES = {
    R:   { id: "R",   label: "RARE",         stars: 1, color: "#9fc6e8", weight: 70, appeal: [100, 199] },
    SR:  { id: "SR",  label: "SUPER RARE",   stars: 2, color: "#f3d18b", weight: 25, appeal: [300, 399] },
    SSR: { id: "SSR", label: "SPECIAL RARE", stars: 3, color: "#f2a0c4", weight: 5,  appeal: [500, 599] }
  };

  // Per-member card theme (monogram colors + flavour line). Original text/art.
  const MEMBER_THEMES = {
    "Yi Shyan":  { colors: ["#8be7d2", "#2b6f77"], flavor: "Graceful leader of every beat." },
    "Devi":      { colors: ["#f2a0c4", "#8a3f6d"], flavor: "Turns every stage into a celebration." },
    "Amanda":    { colors: ["#f3d18b", "#9c6b2f"], flavor: "Sunshine pressed between the notes." },
    "Ann'Drea":  { colors: ["#a8a2ef", "#4b3f8f"], flavor: "A dreamer who never drops the rhythm." },
    "Hillary":   { colors: ["#8bd3f7", "#2c5f8a"], flavor: "Cool waves in a summer melody." },
    "Khalies":   { colors: ["#ffb3c1", "#8f3f52"], flavor: "Sweet voice, sharper choreography." },
    "Salwa":     { colors: ["#c5f4df", "#2f7759"], flavor: "Quiet sparkle, unstoppable groove." },
    "Tiffany":   { colors: ["#ffd9a0", "#8a5a2b"], flavor: "Golden hour in human form." },
    "Maia":      { colors: ["#d7c9ff", "#5a4b8f"], flavor: "Stardust follows her footwork." },
    "Mashiro":   { colors: ["#bfe8ff", "#37708f"], flavor: "A pocket-sized burst of energy." }
  };

  const ART = {
    R:   ["assets/cards/art-r1.png", "assets/cards/art-r2.png"],
    SR:  ["assets/cards/art-sr.png"],
    SSR: ["assets/cards/art-ssr.png"]
  };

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
    ["R", "SR", "SSR"].forEach(function (rarity) {
      const theme = MEMBER_THEMES[member] || { colors: ["#8be7d2", "#2b6f77"], flavor: "" };
      POOL.push({
        id: slug(member) + "-" + rarity.toLowerCase(),
        name: member,
        rarity: rarity,
        art: ART[rarity][i % ART[rarity].length],
        colors: theme.colors,
        flavor: theme.flavor,
        appeal: appealOf(rarity, i)
      });
    });
  });

  function get(id) {
    return POOL.find(function (c) { return c.id === id; }) || null;
  }

  function owned(id) {
    return KLP48.Save.data.cards[id] || 0;
  }

  function pickWeightedRarity() {
    const roll = Math.random() * 100;
    let acc = 0;
    for (const key of ["R", "SR", "SSR"]) {
      acc += RARITIES[key].weight;
      if (roll < acc) return key;
    }
    return "R";
  }

  // Grants one random card (rarity-weighted) and records ownership.
  function grantRandom() {
    const rarity = pickWeightedRarity();
    const candidates = POOL.filter(function (c) { return c.rarity === rarity; });
    const card = candidates[Math.floor(Math.random() * candidates.length)];
    const isNew = owned(card.id) === 0;
    KLP48.Save.data.cards[card.id] = owned(card.id) + 1;
    KLP48.Save.save();
    return { card: card, isNew: isNew };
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

    const cards = [grantRandom(), grantRandom(), grantRandom()];
    return { ok: true, points: points, streak: streak, cards: cards };
  }

  return {
    RARITIES: RARITIES,
    POOL: POOL,
    get: get,
    owned: owned,
    grantRandom: grantRandom,
    canClaim: canClaim,
    claimDaily: claimDaily,
    timeUntilNextClaim: timeUntilNextClaim
  };
})();
