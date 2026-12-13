// water.js — seeded randomness, tide clock, and what bites where, when, on what.
import { SPECIES, RARITY } from "./species.js";
import { SPOTS } from "./spots.js";

export function makeRng(seed) {
  let s = (seed >>> 0) || 7;
  return function rng() {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const TIMES = ["dawn", "day", "dusk", "night"];
export function timeOfDay(frac) { // frac 0..1 across one storm day
  if (frac < 0.22) return "dawn";
  if (frac < 0.55) return "day";
  if (frac < 0.82) return "dusk";
  return "night";
}
export function tideLabel(frac) {
  const names = ["LOW TIDE", "FLOOD TIDE", "HIGH TIDE", "EBB TIDE"];
  return names[Math.min(3, Math.floor(frac * 4))];
}
// Weight every species for this exact spot + bait + time, then draw one. Golden bait
// (index 11) is the priced legendary bet: it multiplies legendary weight hard.
export function pickSpecies(rng, spotIdx, baitIdx, time, golden) {
  let total = 0;
  const weights = SPECIES.map((sp) => {
    let w = RARITY[sp.rarity].weight;
    if (sp.spots.includes(spotIdx)) w *= 6; else w *= 0.12;
    if (sp.baits.includes(baitIdx)) w *= 5; else w *= 0.25;
    if (sp.times.includes(time)) w *= 4; else w *= 0.15;
    if (golden && sp.rarity === "legendary") w *= 9;
    if (golden && sp.rarity === "rare") w *= 2;
    if (spotIdx === 5 && time === "night" && sp.rarity === "legendary") w *= 4;
    total += w;
    return w;
  });
  let roll = rng() * total;
  for (let i = 0; i < SPECIES.length; i++) { roll -= weights[i]; if (roll <= 0) return SPECIES[i]; }
  return SPECIES[0];
}
export function rollWeight(rng, sp) {
  const t = Math.pow(rng(), 1.6); // most catches modest, trophies rare
  return +(sp.minKg + (sp.maxKg - sp.minKg) * t).toFixed(1);
}
export function biteDelay(rng, spotIdx, chummed, castQuality) {
  const spot = SPOTS[spotIdx];
  let base = 2.2 + rng() * 4.5;
  base /= spot.bite;
  if (chummed) base *= 0.55;
  base *= 1.25 - castQuality * 0.5; // a placed cast is bitten sooner
  return Math.max(0.9, base);
}
