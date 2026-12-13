// spots.js — the six harbour spots, twelve baits, four rods and line upgrades.
export const SPOTS = [
  { name: "Lantern Pier", short: "PIER", x: 0.16, y: 0.62, depth: "shallow", note: "Lantern light draws the small and the strange.", bite: 1.15, risk: 0.7 },
  { name: "The Wreck", short: "WRECK", x: 0.42, y: 0.40, depth: "deep", note: "Snags bite back. Big residents, lost tackle.", bite: 0.9, risk: 1.35 },
  { name: "Kelp Beds", short: "KELP", x: 0.30, y: 0.78, depth: "mid", note: "Green cover, green tempers. Steer or tangle.", bite: 1.05, risk: 1.1 },
  { name: "Bell Tower", short: "BELL", x: 0.62, y: 0.30, depth: "mid", note: "The drowned bell tolls under the tide.", bite: 0.95, risk: 0.9 },
  { name: "The Channel", short: "CHANNEL", x: 0.72, y: 0.62, depth: "deep", note: "Fast water, fast mouths, dawn runs.", bite: 1.0, risk: 1.0 },
  { name: "Deep Hole", short: "DEEP HOLE", x: 0.86, y: 0.82, depth: "abyss", note: "No bottom on the chart. Night only, truly.", bite: 0.72, risk: 1.5 }
];
export const BAITS = [
  { name: "Crumb", cost: 1, note: "sprats + smelt" },
  { name: "Silver Midge", cost: 2, note: "small silver mouths" },
  { name: "Kelp Worm", cost: 3, note: "kelp + bottom feeders" },
  { name: "Ledger Dough", cost: 3, note: "bream, tench, cats" },
  { name: "Lantern Fly", cost: 4, note: "surface risers" },
  { name: "Crab Paste", cost: 5, note: "perch, wrasse, trout" },
  { name: "Bell Grain", cost: 6, note: "carp + koi" },
  { name: "Storm Sprat", cost: 7, note: "predators" },
  { name: "Wreck Squid", cost: 8, note: "wreck + channel hunters" },
  { name: "Rotten Ledger", cost: 9, note: "catfish, rays, sharks" },
  { name: "Glow Shrimp", cost: 12, note: "night + deep things" },
  { name: "Golden Bait", cost: 120, note: "legendary odds" }
];
export const RODS = [
  { name: "Pier Cane", price: 0, power: 0.85, tolerance: 0.85, note: "Bends. Forgives little." },
  { name: "Harbour Glass", price: 180, power: 1.0, tolerance: 1.0, note: "Honest all-rounder." },
  { name: "Bell Tower Carbon", price: 420, power: 1.18, tolerance: 1.15, note: "Steers runs, holds red longer." },
  { name: "Storm Ledger Rod", price: 900, power: 1.38, tolerance: 1.35, note: "Built for the last cast." }
];
export const LINES = [
  { name: "Twine Line", price: 0, strength: 1.0 },
  { name: "Tarred Line", price: 120, strength: 1.18 },
  { name: "Golden Wire", price: 350, strength: 1.4 }
];
export const CHUM_COST = 40;
export const GOLDEN_BAIT_COST = 120;
