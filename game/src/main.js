// main.js — TIDE LEDGER: One Cast Before the Storm. State machine, input, game loop.
// Seven days on a lantern pier: choose spot + bait + rod, place the cast, strike the
// bite, then read the golden tension line home — while the rival ledger ticks beside yours.
import { SPOTS, BAITS, RODS, LINES, CHUM_COST } from "./spots.js";
import { SPECIES } from "./species.js";
import { makeRng, timeOfDay, pickSpecies, rollWeight, biteDelay } from "./water.js";
import { newCast, sweepPower, castQuality, launch, stepBobber } from "./cast.js";
import { newFight, stepFight } from "./tension.js";
import { newLedger, recordCatch, sellHeld, spend, priceOf } from "./ledger.js";
import { newRival, stepRival } from "./rival.js";
import { newStorm, stepStorm, dayFrac, nextDay, TOTAL_DAYS } from "./storm.js";
import { draw, W, H } from "./render.js";
import { applyShot } from "./shots.js";

const params = new URLSearchParams(location.search);
const seed = parseInt(params.get("seed") || "7", 10) || 7;
const rng = makeRng(seed);
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
canvas.width = W; canvas.height = H;

function freshState() {
  return {
    phase: "choose", t: 0, shot: null, timeName: null,
    storm: newStorm(), ledger: newLedger(), rival: newRival(),
    spotIdx: 0, baitIdx: 0, rodTier: 0, lineTier: 0, ownedRod: 0, goldenArmed: false,
    chummed: false, discovered: [true, false, false, false, false, false],
    cast: newCast(), fight: null, pending: null, biteTimer: 0, biteWindow: 0,
    landedEntry: null, landedSpecies: null, message: "", messageT: 0,
    buttons: [], keys: {}, mouseDown: false, fishX: null, fishY: null, fishSize: null, breach: null
  };
}
let state = freshState();
const shotName = params.get("shot");
if (shotName) {
  applyShot(state, shotName);
  // Day-end log prices come from the real pricing rule, never staged numbers.
  for (const e of state.ledger.dayLog) e.price = priceOf(SPECIES[e.speciesId], e.kg);
}

function say(msg) {
  state.message = msg; state.messageT = 3.2;
  if (statusEl) statusEl.textContent = msg;
}
function timeName() { return state.timeName || timeOfDay(dayFrac(state.storm)); }

function startAim() {
  const bait = BAITS[state.baitIdx];
  if (state.baitIdx === 11 && !state.goldenArmed) {
    if (!spend(state.ledger, bait.cost)) { say("Golden Bait costs 120 — the ledger says no."); return; }
    state.goldenArmed = true;
  } else if (state.baitIdx !== 11) {
    if (!spend(state.ledger, bait.cost)) { say("Cannot afford " + bait.name + " (" + bait.cost + "). Pick cheaper bait."); return; }
  }
  state.phase = "aim";
  state.cast = newCast();
  say("Place it in the green — " + SPOTS[state.spotIdx].name + ", " + timeName() + ".");
}
function launchCast() {
  state.phase = "cast";
  launch(state.cast, 300, 330, state.cast.power);
}
function splashDown() {
  const quality = castQuality(state.cast.power);
  state.pending = pickSpecies(rng, state.spotIdx, state.baitIdx, timeName(), state.goldenArmed);
  state.biteTimer = biteDelay(rng, state.spotIdx, state.chummed, quality);
  state.phase = "wait";
  say(quality >= 1 ? "Perfect placement. Watch the bobber…" : "Cast away. Watch the bobber…");
}
function strike() {
  const sp = state.pending;
  const kg = rollWeight(rng, sp);
  state.fight = newFight(sp, kg, RODS[state.rodTier], LINES[state.lineTier], SPOTS[state.spotIdx].risk);
  state.phase = "fight";
  state.goldenArmed = false; state.chummed = false;
  say("Hooked — " + sp.name + "! Read the line: ease when it sings red.");
}
function endFight(result) {
  const f = state.fight;
  if (result === "landed") {
    state.landedEntry = recordCatch(state.ledger, f.species, f.weightKg);
    state.landedSpecies = f.species;
    state.phase = "landed";
    say("Landed: " + f.species.name + " " + f.weightKg.toFixed(1) + " kg — catch " + state.ledger.totalCaught + " counted.");
  } else if (result === "snapped") {
    state.phase = "choose";
    say("SNAP. The line sang once too often — " + f.species.name + " keeps the harbour.");
  } else if (result === "cut") {
    state.phase = "choose";
    say("Line cut. Catch lost, rod saved. The ledger respects the choice.");
  }
  state.fight = null;
}
function endDay() {
  state.phase = "log";
  say("Storm landfall. Day " + state.storm.day + " is written in the log.");
}
function doNextDay() {
  if (state.phase === "done") { state = freshState(); say("A new week. One cast before the storm."); return; }
  const finished = nextDay(state.storm);
  state.ledger.dayLog = [];
  state.chummed = false;
  if (finished || state.storm.day > TOTAL_DAYS) {
    state.phase = "done";
    say("Seven days written. The final ledger stands.");
  } else {
    state.phase = "choose";
    say("Day " + state.storm.day + ". The storm wall is nearer. Rival ledger: " + state.rival.balance + ".");
  }
}
function buy(kind) {
  if (kind === "rod" && RODS[state.rodTier + 1]) {
    const rod = RODS[state.rodTier + 1];
    if (!spend(state.ledger, rod.price)) { say("Cannot afford " + rod.name + " yet."); return; }
    state.rodTier++; state.ownedRod = state.rodTier;
    say("Bought " + rod.name + ". " + rod.note);
  } else if (kind === "line" && LINES[state.lineTier + 1]) {
    const line = LINES[state.lineTier + 1];
    if (!spend(state.ledger, line.price)) { say("Cannot afford " + line.name + " yet."); return; }
    state.lineTier++;
    say("Bought " + line.name + " — it holds red longer.");
  } else if (kind === "golden") {
    if (!spend(state.ledger, BAITS[11].cost)) { say("Golden Bait costs 120."); return; }
    state.goldenArmed = true; state.baitIdx = 11;
    say("Golden Bait armed for the next cast. Legendary odds.");
  }
}

function act(action) {
  if (!action) return;
  if (action.startsWith("spot:")) { state.spotIdx = +action.slice(5); state.discovered[state.spotIdx] = true; return; }
  if (action.startsWith("bait:")) { state.baitIdx = +action.slice(5); return; }
  if (action.startsWith("buy:")) { buy(action.slice(4)); return; }
  switch (action) {
    case "cast": if (state.phase === "choose") startAim(); break;
    case "launch": if (state.phase === "aim") launchCast(); break;
    case "chum":
      if (state.chummed) { say("Chum slick already working."); }
      else if (spend(state.ledger, CHUM_COST)) { state.chummed = true; say("Chummed −" + CHUM_COST + ". Bites come faster this cast."); }
      else say("Chum costs " + CHUM_COST + " — ledger too thin.");
      break;
    case "cut": if (state.phase === "fight") endFight("cut"); break;
    case "sell-now":
      if (state.phase === "landed") {
        const v = sellHeld(state.ledger, false);
        say("Sold for " + v + ". Ledger " + state.ledger.balance + ".");
        state.phase = "choose";
      } break;
    case "hold":
      if (state.phase === "landed") { say("Held for the shop (+25% at day end)."); state.phase = "choose"; }
      break;
    case "sell-shop":
      if (state.phase === "log") {
        const v = sellHeld(state.ledger, true);
        say(v > 0 ? "Shop paid " + v + " (+25%). Ledger " + state.ledger.balance + "." : "Nothing held to sell.");
      } break;
    case "next-day": if (state.phase === "log" || state.phase === "done") doNextDay(); break;
    case "reel-hold": break; // held via mouseDown
  }
}

function primary() { // Space / click on water
  if (state.phase === "choose") startAim();
  else if (state.phase === "aim") launchCast();
  else if (state.phase === "bite") strike();
  else if (state.phase === "log") act("sell-shop");
  else if (state.phase === "done") doNextDay();
}

addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if ([" ", "arrowleft", "arrowright", "arrowup", "arrowdown"].includes(k)) e.preventDefault();
  if (e.repeat) return;
  state.keys[k] = true;
  if (state.shot) return;
  if (k === " " || k === "enter") { if (state.phase !== "fight") primary(); return; }
  if (state.phase === "choose") {
    if (k >= "1" && k <= "6") act("spot:" + (+k - 1));
    else if (k === "q") state.baitIdx = (state.baitIdx + BAITS.length - 1) % BAITS.length;
    else if (k === "e") state.baitIdx = (state.baitIdx + 1) % BAITS.length;
    else if (k === "r") state.rodTier = (state.rodTier + 1) % (state.ownedRod + 1);
    else if (k === "h") act("chum");
  } else if (state.phase === "fight") {
    if (k === "c") endFight("cut");
  } else if (state.phase === "landed") {
    if (k === "s") act("sell-now");
    else if (k === "h") act("hold");
  } else if (state.phase === "log" || state.phase === "done") {
    if (k === "s") act("sell-shop");
    else if (k === "b") buy("rod");
    else if (k === "l") buy("line");
    else if (k === "g") buy("golden");
    else if (k === "n") doNextDay();
  }
});
addEventListener("keyup", (e) => { state.keys[e.key.toLowerCase()] = false; });

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener("pointerdown", (e) => {
  if (state.shot) return;
  const p = canvasPos(e);
  state.mouseDown = true;
  const hit = [...state.buttons].reverse().find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (hit) { if (hit.action !== "reel-hold") act(hit.action); return; }
  if (state.phase !== "fight") primary();
});
addEventListener("pointerup", () => { state.mouseDown = false; });

function update(dt) {
  state.t += dt;
  if (state.messageT > 0) state.messageT -= dt;
  const inDay = !["log", "done"].includes(state.phase);
  if (inDay) {
    if (stepStorm(state.storm, dt)) { endDay(); return; }
    const gain = stepRival(state.rival, dt, rng, state.storm.day);
    if (gain >= 42) say("Rival boat hauls +" + gain + " — their ledger ticks to " + state.rival.balance + ".");
  }
  if (state.phase === "aim") sweepPower(state.cast, dt);
  else if (state.phase === "cast") { if (stepBobber(state.cast, dt, 500)) splashDown(); }
  else if (state.phase === "wait") {
    state.biteTimer -= dt;
    if (state.biteTimer <= 0) { state.phase = "bite"; state.biteWindow = 1.15; say("BITE! Strike — SPACE!"); }
  } else if (state.phase === "bite") {
    state.biteWindow -= dt;
    if (state.biteWindow <= 0) { state.phase = "choose"; state.goldenArmed = false; state.chummed = false; say("Too slow — it tasted the bait and left."); }
  } else if (state.phase === "fight" && state.fight) {
    const steer = (state.keys["a"] || state.keys["arrowleft"]) ? -1
      : (state.keys["d"] || state.keys["arrowright"]) ? 1 : 0;
    const reeling = !!(state.keys[" "] || state.mouseDown);
    const result = stepFight(state.fight, dt, { reeling, steer }, rng);
    if (result !== "fighting") endFight(result);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.shot) update(dt);
  draw(state, ctx);
  requestAnimationFrame(frame);
}
if (!state.shot) say("Day 1, dawn. Pick a spot — the rival is already casting.");
requestAnimationFrame(frame);
