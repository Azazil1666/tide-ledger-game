// shots.js — deterministic staged states for screenshots, rendered by the real game code.
// ?shot=cover|map|ledger|night&seed=7 — same render path, honest mid-game moments.
import { SPECIES } from "./species.js";
import { RODS, LINES } from "./spots.js";
import { newFight } from "./tension.js";

function seedLedger(state, balance, caught) {
  state.ledger.balance = balance;
  state.ledger.totalCaught = caught;
}
export function applyShot(state, shot) {
  state.shot = shot;
  state.t = 2.4;
  state.message = ""; state.messageT = 0;
  if (shot === "cover") {
    // Mid-crisis: huge silver legendary breaching, line singing at 92%.
    state.phase = "fight"; state.timeName = "dusk";
    state.storm.day = 3; state.storm.left = 252; // 4:12 to storm
    seedLedger(state, 1240, 17);
    state.rival.balance = 1180; state.rival.caught = 15;
    state.spotIdx = 4; state.baitIdx = 11; state.rodTier = 2; state.lineTier = 1;
    const king = SPECIES.find((s) => s.name === "Silver Harbour King");
    state.fight = newFight(king, 9.4, RODS[2], LINES[1], 1);
    state.fight.tension = 92; state.fight.distance = 34; state.fight.runLeft = 0;
    state.fishX = 618; state.fishY = 402; state.fishSize = 118; state.breach = 1;
    state.discovered = [true, true, true, true, true, false];
  } else if (shot === "map") {
    state.phase = "choose"; state.timeName = "dawn";
    state.storm.day = 2; state.storm.left = 148;
    seedLedger(state, 860, 9);
    state.rival.balance = 905; state.rival.caught = 10;
    state.spotIdx = 3; state.baitIdx = 6; state.rodTier = 1; state.lineTier = 0;
    state.chummed = true;
    state.discovered = [true, true, true, true, false, false];
  } else if (shot === "ledger") {
    state.phase = "log"; state.timeName = "night";
    state.storm.day = 3; state.storm.left = 0;
    seedLedger(state, 1240, 17);
    state.rival.balance = 1180; state.rival.caught = 15;
    state.rodTier = 2; state.lineTier = 1;
    const rows = [
      ["Silver Harbour King", "legendary", 6.2, 22], ["Storm Mackerel", "uncommon", 1.4, 0],
      ["Bell Saint Carp", "rare", 3.8, 3], ["Channel Pike", "uncommon", 2.9, 4],
      ["Lantern Koi", "rare", 2.4, 3], ["Wreck Pollack", "common", 1.6, 1],
      ["Kelp Queen Wrasse", "rare", 2.1, 2]
    ];
    // Prices shown are the game's own priceOf values, recomputed in main via ledger rules.
    state.ledger.dayLog = rows.map(([name, rarity, kg, id]) => ({ name, rarity, kg, price: 0, speciesId: id }));
    state.ledger.held = state.ledger.dayLog.slice(5); // two small fish still held for the shop
    state.discovered = [true, true, true, true, true, true];
  } else if (shot === "night") {
    state.phase = "fight"; state.timeName = "night";
    state.storm.day = 5; state.storm.left = 96;
    seedLedger(state, 1715, 26);
    state.rival.balance = 1602; state.rival.caught = 24;
    state.spotIdx = 5; state.baitIdx = 10; state.rodTier = 2; state.lineTier = 2;
    const lev = SPECIES.find((s) => s.name === "Deep Ledger Leviathan");
    state.fight = newFight(lev, 14.6, RODS[2], LINES[2], 1.5);
    state.fight.tension = 88; state.fight.distance = 48;
    state.fight.runDir = 1; state.fight.runLeft = 1.2;
    state.fishX = 640; state.fishY = 430; state.fishSize = 108; state.breach = 0.8;
    state.discovered = [true, true, true, true, true, true];
  }
  return state;
}
export const SHOT_NAMES = ["cover", "map", "ledger", "night"];
