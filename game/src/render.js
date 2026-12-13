// render.js — painting the drowned harbour: dusk water, lantern pier, storm wall,
// rival boat, the golden tension line, and pier-side panels kept out of the water.
import { SPOTS, BAITS, RODS, LINES, CHUM_COST } from "./spots.js";
import { RARITY } from "./species.js";
import { tensionBand } from "./tension.js";
import { fmt, heldValue, shopOffers } from "./ledger.js";
import { gapText } from "./rival.js";
import { stormClock, dayFrac } from "./storm.js";
import { timeOfDay, tideLabel } from "./water.js";

export const W = 1280, H = 720;
export const PANEL_X = 952;
const INK = "#ffffff", MUTED = "#cfe3f2", GOLD = "#ffd23d", PANEL = "rgba(7,17,29,0.94)";
const FONT = "'Trebuchet MS', Verdana, system-ui, sans-serif";
export const COUNT_STRIP = "48 SPECIES · 6 SPOTS · 4 RODS · 12 BAITS · 7 DAYS · STORM COMING";

const PALETTES = {
  dawn:  { sky: ["#2b3a67", "#c96f4a", "#f2b879"], water: ["#1d4e5e", "#0d2f42"], sun: "#ffd9a0", dark: 0.25 },
  day:   { sky: ["#3d7ea6", "#8fc3d9", "#d9ecf2"], water: ["#1f6f7a", "#0e3d4d"], sun: "#fff3c2", dark: 0 },
  dusk:  { sky: ["#1d2148", "#7a3d63", "#e8845c"], water: ["#173f57", "#0a2438"], sun: "#ffb37a", dark: 0.45 },
  night: { sky: ["#050a1e", "#0d1b3a", "#1d2f52"], water: ["#0a2a3d", "#041626"], sun: "#e8f2ff", dark: 0.85 }
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, colour, align = "left", weight = 700) {
  ctx.font = weight + " " + size + "px " + FONT;
  ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillText(s, x, y);
}
function panel(ctx, x, y, w, h, stroke = "rgba(255,210,61,0.35)") {
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = PANEL; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke();
}
function button(state, ctx, x, y, w, h, label, action, opts = {}) {
  const hot = opts.hot;
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = hot ? "#b8860b" : "rgba(23,48,74,0.95)"; ctx.fill();
  ctx.strokeStyle = hot ? GOLD : "rgba(160,200,230,0.55)"; ctx.lineWidth = hot ? 3 : 1.5; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2, opts.size || 17, hot ? "#14100a" : INK, "center", 800);
  state.buttons.push({ x, y, w, h, action });
}

// ---- species silhouettes: each shape family drawn from its own body plan ----
const SHAPES = {
  sleek: { len: 2.25, h: 0.55 }, round: { len: 1.55, h: 0.88 }, eel: { len: 2.9, h: 0.32 },
  flat: { len: 1.65, h: 0.5 }, spiky: { len: 1.55, h: 0.82 }, cat: { len: 1.95, h: 0.66 },
  ray: { len: 1.85, h: 0.42 }, shark: { len: 2.35, h: 0.62 }, koi: { len: 1.75, h: 0.68 },
  angler: { len: 1.3, h: 0.95 }
};
export function drawSpecies(ctx, sp, x, y, size, angle = 0, flip = 1, t = 0) {
  const s = SHAPES[sp.shape] || SHAPES.sleek;
  const L = size * s.len, Hh = size * s.h;
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(flip, 1);
  if (sp.rarity === "legendary") { ctx.shadowColor = GOLD; ctx.shadowBlur = 34; }
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.72, -Hh * 0.62); ctx.lineTo(-L * 0.62, 0); ctx.lineTo(-L * 0.72, Hh * 0.62);
  ctx.closePath(); ctx.fill();
  // body
  const body = new Path2D();
  if (sp.shape === "eel") {
    body.moveTo(-L * 0.5, Math.sin(t * 3) * Hh * 0.3);
    body.bezierCurveTo(-L * 0.15, -Hh, L * 0.25, Hh * 0.7, L * 0.5, -Hh * 0.15);
    body.bezierCurveTo(L * 0.25, Hh * 0.9, -L * 0.15, -Hh * 0.2, -L * 0.5, Math.sin(t * 3) * Hh * 0.3 + Hh * 0.55);
  } else if (sp.shape === "ray") {
    body.moveTo(-L * 0.5, 0);
    body.bezierCurveTo(-L * 0.1, -Hh * 1.5, L * 0.35, -Hh * 1.1, L * 0.52, 0);
    body.bezierCurveTo(L * 0.35, Hh * 1.1, -L * 0.1, Hh * 1.5, -L * 0.5, 0);
  } else {
    body.moveTo(-L * 0.5, 0);
    body.bezierCurveTo(-L * 0.2, -Hh * 0.95, L * 0.28, -Hh * 0.85, L * 0.52, -Hh * 0.08);
    body.bezierCurveTo(L * 0.3, Hh * 0.8, -L * 0.2, Hh * 0.95, -L * 0.5, 0);
  }
  body.closePath();
  const grad = ctx.createLinearGradient(0, -Hh, 0, Hh);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad; ctx.fill(body);
  ctx.shadowBlur = 0;
  ctx.save(); ctx.clip(body);
  ctx.globalAlpha = 0.5; ctx.fillStyle = sp.fin;
  if (sp.pattern === "bands") for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.35 + i * L * 0.17, -Hh, L * 0.07, Hh * 2);
  if (sp.pattern === "stripe") ctx.fillRect(-L * 0.5, -Hh * 0.16, L, Hh * 0.3);
  if (sp.pattern === "spots") for (let i = 0; i < 14; i++) {
    const px = -L * 0.4 + ((i * 37) % 80) / 100 * L, py = -Hh * 0.6 + ((i * 53) % 110) / 100 * Hh;
    ctx.beginPath(); ctx.arc(px, py, size * 0.07, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1; ctx.restore();
  // dorsal + pectoral fins, shape signatures
  ctx.fillStyle = sp.fin;
  if (sp.shape === "shark" || sp.shape === "sleek") {
    ctx.beginPath(); ctx.moveTo(-L * 0.05, -Hh * 0.72); ctx.lineTo(L * 0.1, -Hh * 1.45); ctx.lineTo(L * 0.22, -Hh * 0.66); ctx.closePath(); ctx.fill();
  }
  if (sp.shape === "spiky") for (let i = 0; i < 6; i++) {
    const px = -L * 0.3 + i * L * 0.13;
    ctx.beginPath(); ctx.moveTo(px, -Hh * 0.7); ctx.lineTo(px + L * 0.05, -Hh * 1.5); ctx.lineTo(px + L * 0.1, -Hh * 0.66); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(L * 0.08, Hh * 0.42, L * 0.16, Hh * 0.3, 0.7, 0, 7); ctx.fill();
  if (sp.shape === "cat") {
    ctx.strokeStyle = sp.belly; ctx.lineWidth = Math.max(2, size * 0.035);
    for (const dy of [-0.18, 0.05, 0.28]) {
      ctx.beginPath(); ctx.moveTo(L * 0.48, Hh * dy);
      ctx.quadraticCurveTo(L * 0.72, Hh * (dy + 0.25), L * 0.88, Hh * (dy + 0.55)); ctx.stroke();
    }
  }
  if (sp.shape === "angler" || sp.name.includes("Lanternfish")) {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = Math.max(2, size * 0.04);
    ctx.beginPath(); ctx.moveTo(L * 0.3, -Hh * 0.7); ctx.quadraticCurveTo(L * 0.62, -Hh * 1.5, L * 0.8, -Hh * 1.15); ctx.stroke();
    ctx.fillStyle = "#ffe9a8"; ctx.shadowColor = "#ffd23d"; ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.arc(L * 0.8, -Hh * 1.12, size * 0.11, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  }
  // gill + eye + mouth
  ctx.strokeStyle = "rgba(10,20,30,0.45)"; ctx.lineWidth = Math.max(2, size * 0.03);
  ctx.beginPath(); ctx.arc(L * 0.3, 0, Hh * 0.62, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = "#0b1622"; ctx.beginPath(); ctx.arc(L * 0.38, -Hh * 0.22, Math.max(3, size * 0.075), 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(L * 0.4, -Hh * 0.27, Math.max(1.2, size * 0.028), 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(10,20,30,0.6)";
  ctx.beginPath(); ctx.moveTo(L * 0.52, Hh * 0.12); ctx.quadraticCurveTo(L * 0.42, Hh * 0.3, L * 0.32, Hh * 0.26); ctx.stroke();
  ctx.restore();
}

// ---- the harbour scene ----
function drawScene(state, ctx) {
  const time = state.timeName || timeOfDay(dayFrac(state.storm));
  const pal = PALETTES[time];
  const t = state.t;
  const horizon = 308;
  let g = ctx.createLinearGradient(0, 58, 0, horizon);
  g.addColorStop(0, pal.sky[0]); g.addColorStop(0.62, pal.sky[1]); g.addColorStop(1, pal.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 58, PANEL_X, horizon - 58);
  // sun / moon low over the harbour mouth
  const sunX = 700, sunY = time === "night" ? 128 : 252;
  ctx.fillStyle = pal.sun; ctx.shadowColor = pal.sun; ctx.shadowBlur = time === "night" ? 26 : 52;
  ctx.beginPath(); ctx.arc(sunX, sunY, time === "night" ? 30 : 42, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  if (time === "night") for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.35 + ((i * 29) % 60) / 100; ctx.fillStyle = "#fff";
    ctx.fillRect((i * 137) % PANEL_X, 66 + (i * 53) % 190, 2, 2);
  }
  ctx.globalAlpha = 1;
  // drowned town + bell tower silhouette
  ctx.fillStyle = "rgba(10,18,34,0.88)";
  const roofs = [[40, 250, 90, 58], [140, 232, 70, 76], [430, 244, 110, 64], [760, 238, 90, 70], [850, 252, 80, 56]];
  for (const [x, y, w, h] of roofs) { ctx.fillRect(x, y, w, h); ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + w / 2, y - 30); ctx.lineTo(x + w + 6, y); ctx.closePath(); ctx.fill(); }
  ctx.fillRect(588, 150, 44, 158); // bell tower
  ctx.beginPath(); ctx.moveTo(580, 150); ctx.lineTo(610, 104); ctx.lineTo(640, 150); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.arc(610, 196, 11, 0, 7); ctx.fill(); // the bell, lit
  ctx.fillStyle = "rgba(255,217,138,0.9)";
  for (let i = 0; i < 16; i++) ctx.fillRect(58 + (i * 61) % 850, 258 + (i * 23) % 34, 7, 9);
  // storm wall closing from the right, nearer each day
  const wallX = PANEL_X - 60 - state.storm.day * 26 - dayFrac(state.storm) * 60;
  const wg = ctx.createLinearGradient(wallX - 190, 0, PANEL_X, 0);
  wg.addColorStop(0, "rgba(16,22,44,0)"); wg.addColorStop(0.55, "rgba(16,22,44,0.72)"); wg.addColorStop(1, "rgba(8,12,28,0.97)");
  ctx.fillStyle = wg; ctx.fillRect(wallX - 190, 58, PANEL_X - wallX + 190, horizon - 58 + 130);
  ctx.fillStyle = "rgba(24,32,58,0.95)";
  for (let i = 0; i < 9; i++) {
    const cx = wallX + (i % 3) * 62 + Math.sin(t * 0.4 + i) * 6, cy = 92 + i * 34;
    ctx.beginPath(); ctx.ellipse(cx, cy, 105 - (i % 3) * 18, 34, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = "rgba(190,215,245,0.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const rx = wallX + ((i * 47 + t * 260) % 230), ry = 90 + ((i * 83 + t * 340) % 330);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 9, ry + 24); ctx.stroke();
  }
  // water
  g = ctx.createLinearGradient(0, horizon, 0, 686);
  g.addColorStop(0, pal.water[0]); g.addColorStop(1, pal.water[1]);
  ctx.fillStyle = g; ctx.fillRect(0, horizon, PANEL_X, 686 - horizon);
  // sun path + wave flecks
  for (let i = 0; i < 90; i++) {
    const y = horizon + 8 + ((i * 41) % 360);
    const spread = 26 + (y - horizon) * 0.55;
    const x = sunX + Math.sin(i * 7.3 + t * 1.4) * spread;
    ctx.globalAlpha = 0.1 + ((i * 17) % 40) / 130;
    ctx.fillStyle = pal.sun; ctx.fillRect(x, y, 16 + (i % 5) * 9, 3);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(190,230,245,0.28)"; ctx.lineWidth = 2;
  for (let r = 0; r < 7; r++) {
    ctx.beginPath();
    for (let x = 0; x <= PANEL_X; x += 24) {
      const y = horizon + 26 + r * 52 + Math.sin(x * 0.02 + t * 1.7 + r * 1.6) * 4;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  drawRivalBoat(state, ctx, horizon);
  drawPierAndKeeper(state, ctx);
}

function drawRivalBoat(state, ctx, horizon) {
  const t = state.t;
  // Distant, far left: clear of the breaching catch, the line and the pier keeper.
  const x = 118 + Math.sin(t * 0.5) * 5, y = horizon + 24 + Math.sin(t * 1.3) * 3;
  ctx.save(); ctx.translate(x, y); ctx.scale(0.68, 0.68);
  ctx.fillStyle = "#12263c";
  ctx.beginPath(); ctx.moveTo(-86, 0); ctx.lineTo(86, 0); ctx.lineTo(58, 34); ctx.lineTo(-58, 34); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#0a1828"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -104); ctx.stroke();
  ctx.fillStyle = "rgba(232,240,248,0.92)";
  ctx.beginPath(); ctx.moveTo(4, -100); ctx.lineTo(4, -8); ctx.lineTo(62, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c0392b";
  ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(38, -94); ctx.lineTo(0, -82); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a"; ctx.shadowColor = "#ffd23d"; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(-52, -16, 7, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
  // rival silhouette hauling a line
  ctx.strokeStyle = "#0a1828"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-34, -2); ctx.lineTo(-30, -34); ctx.lineTo(-8, -46); ctx.stroke();
  ctx.fillStyle = "#0a1828"; ctx.beginPath(); ctx.arc(-32, -44, 9, 0, 7); ctx.fill();
  ctx.restore();
  // Nameplate so the rival reads at thumbnail size — but never bleeding
  // through the map / ledger panels that cover the harbour.
  if (state.phase !== "choose" && state.phase !== "log" && state.phase !== "done") {
    rr(ctx, x - 72, y + 36, 144, 28, 8); ctx.fillStyle = "rgba(7,17,29,0.88)"; ctx.fill();
    text(ctx, "RIVAL " + fmt(state.rival.balance), x, y + 51, 16, "#ffb3a8", "center", 800);
  }
}

function rodTip(state) {
  const bend = state.phase === "fight" && state.fight ? state.fight.tension / 100 : 0.18;
  return { x: 348 - bend * 82, y: 316 + bend * 102, bend };
}
function drawPierAndKeeper(state, ctx) {
  const t = state.t;
  // pier deck, foreground left
  ctx.fillStyle = "#2c2118";
  ctx.beginPath(); ctx.moveTo(0, 686); ctx.lineTo(0, 548); ctx.lineTo(300, 512); ctx.lineTo(392, 686); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.5)"; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(0, 566 + i * 19); ctx.lineTo(318 + i * 11, 528 + i * 19); ctx.stroke(); }
  for (const px of [46, 150, 262]) { ctx.fillStyle = "#1d150e"; ctx.fillRect(px, 520, 18, 166); }
  // lantern posts with warm glow
  for (const [lx, ly] of [[66, 470], [252, 452]]) {
    ctx.strokeStyle = "#14100a"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(lx, ly + 92); ctx.lineTo(lx, ly); ctx.stroke();
    const glow = ctx.createRadialGradient(lx, ly - 8, 2, lx, ly - 8, 92);
    glow.addColorStop(0, "rgba(255,210,90,0.75)"); glow.addColorStop(1, "rgba(255,210,90,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, ly - 8, 92, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffe9a8"; rr(ctx, lx - 11, ly - 24, 22, 30, 5); ctx.fill();
    ctx.strokeStyle = "#14100a"; ctx.lineWidth = 3; rr(ctx, lx - 11, ly - 24, 22, 30, 5); ctx.stroke();
  }
  // keeper silhouette, leaning into the rod
  const tip = rodTip(state);
  const lean = tip.bend * 16;
  ctx.strokeStyle = "#0d1420"; ctx.lineCap = "round";
  ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(168, 516); ctx.lineTo(186 + lean, 438); ctx.stroke(); // torso
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(168, 516); ctx.lineTo(138, 574); ctx.moveTo(168, 516); ctx.lineTo(208, 572); ctx.stroke(); // legs
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(186 + lean, 448); ctx.lineTo(238 + lean, 424); ctx.stroke(); // arm to grip
  ctx.fillStyle = "#0d1420"; ctx.beginPath(); ctx.arc(192 + lean, 418, 17, 0, 7); ctx.fill();
  ctx.fillRect(168 + lean, 402, 52, 8); // hat brim
  // rod, bent double under tension
  ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(224 + lean, 432);
  ctx.quadraticCurveTo(318 - tip.bend * 38, 340 - tip.bend * 48, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = "rgba(255,233,168,0.95)"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(224 + lean, 430);
  ctx.quadraticCurveTo(318 - tip.bend * 38, 338 - tip.bend * 48, tip.x, tip.y); ctx.stroke();
  return tip;
}

function drawLineAndCatch(state, ctx, tip) {
  const t = state.t;
  if (state.phase === "wait" || state.phase === "bite" || state.phase === "cast") {
    const c = state.cast;
    const bx = c.bobberX, by = c.bobberY + (state.phase === "bite" ? 14 : Math.sin(t * 2.6) * 4);
    ctx.strokeStyle = "rgba(255,233,168,0.9)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bx) / 2, Math.min(tip.y, by) - 46, bx, by); ctx.stroke();
    if (state.phase !== "cast") {
      const ringR = state.phase === "bite" ? 34 + Math.sin(t * 10) * 8 : 15 + Math.sin(t * 2.6) * 4;
      ctx.strokeStyle = state.phase === "bite" ? "#ff3b30" : "rgba(220,245,255,0.8)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(bx, by + 8, ringR, ringR * 0.32, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = "#e33"; ctx.beginPath(); ctx.arc(bx, by, 10, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx, by - 5, 10, Math.PI, 0); ctx.fill();
    }
    if (state.phase === "bite") {
      ctx.save(); ctx.translate(bx, by - 78); ctx.rotate(Math.sin(t * 9) * 0.05);
      rr(ctx, -86, -30, 172, 60, 12); ctx.fillStyle = "#c0392b"; ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; rr(ctx, -86, -30, 172, 60, 12); ctx.stroke();
      text(ctx, "BITE!", 0, 2, 40, "#fff", "center", 900);
      ctx.restore();
      text(ctx, "SPACE — STRIKE!", bx, by - 122, 20, GOLD, "center", 900);
    }
    return;
  }
  if (state.phase === "fight" && state.fight) {
    const f = state.fight;
    const runOff = f.runLeft > 0 ? f.runDir * 46 : 0;
    const fx = state.fishX != null ? state.fishX : 470 + f.distance * 3.1 + runOff + f.steer * 18;
    const breach = state.breach != null ? state.breach : Math.max(0, Math.sin(t * 1.9)) * (f.species.rarity === "legendary" ? 1 : 0.55);
    const fy = state.fishY != null ? state.fishY : 520 - breach * 118 + Math.sin(t * 3.1) * 7;
    const size = state.fishSize || (44 + f.weightKg * 7);
    // spray
    ctx.fillStyle = "rgba(230,248,255,0.85)";
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI, r = 30 + ((i * 37) % 70) * (0.4 + breach);
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * r * 1.5, 548 - Math.sin(a) * r * 0.55, 3 + (i % 4), 0, 7); ctx.fill();
    }
    ctx.strokeStyle = "rgba(220,245,255,0.75)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(fx, 552, size * 1.25, 17, 0, 0, 7); ctx.stroke();
    drawSpecies(ctx, f.species, fx, fy, size, -0.5 + breach * 0.28, f.runDir === -1 ? -1 : 1, t);
    // the golden tension line: rod tip to catch, colour is the mechanic
    const band = tensionBand(f.tension);
    ctx.strokeStyle = band.colour; ctx.lineWidth = 3 + f.tension / 26;
    ctx.shadowColor = band.colour; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    const sag = Math.max(0, 60 - f.tension * 0.62);
    ctx.quadraticCurveTo((tip.x + fx) / 2, (tip.y + fy) / 2 + sag, fx + size * 0.9, fy - size * 0.1);
    ctx.stroke(); ctx.shadowBlur = 0;
    if (f.runLeft > 0) {
      const arrow = f.runDir < 0 ? "◀ RUNS LEFT — STEER D ▶" : "RUNS RIGHT — STEER ◀ A";
      rr(ctx, fx - 150, fy - size - 58, 300, 40, 10); ctx.fillStyle = "rgba(7,17,29,0.9)"; ctx.fill();
      text(ctx, arrow, fx, fy - size - 37, 18, GOLD, "center", 900);
    }
  }
  if (state.phase === "landed" && state.landedEntry) {
    const sp = state.landedSpecies;
    drawSpecies(ctx, sp, 520, 452, 92, -0.22, 1, t);
    ctx.strokeStyle = "rgba(255,233,168,0.9)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(600, 436); ctx.stroke();
  }
}

// ---- HUD, count strip, panels ----
function drawHud(state, ctx) {
  ctx.fillStyle = "#07111d"; ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 58, W, 3);
  text(ctx, "TIDE LEDGER", 18, 30, 27, GOLD, "left", 900);
  const yours = state.ledger.balance; // lead must match the LEDGER figure shown beside it
  const items = [
    "DAY " + state.storm.day + " / 7",
    stormClock(state.storm.left) + " TO STORM",
    "CATCH " + state.ledger.totalCaught,
    "LEDGER " + fmt(state.ledger.balance),
    "RIVAL " + fmt(state.rival.balance) + " — " + gapText(yours, state.rival.balance)
  ];
  let x = 252;
  for (const s of items) {
    const hot = s.includes("STORM") && state.storm.left < 45;
    text(ctx, s, x, 30, 20, hot ? "#ff6b5e" : INK, "left", 800);
    x += ctx.measureText(s).width + 34;
  }
}
function drawCountStrip(ctx) {
  ctx.fillStyle = "#07111d"; ctx.fillRect(0, 686, W, 34);
  ctx.fillStyle = GOLD; ctx.fillRect(0, 686, W, 2);
  try { ctx.letterSpacing = "3px"; } catch (e) { /* older canvas */ }
  text(ctx, COUNT_STRIP, W / 2, 704, 19, "#ffe9a8", "center", 900);
  try { ctx.letterSpacing = "0px"; } catch (e) { /* noop */ }
}

function drawChoosePanel(state, ctx) {
  const x = PANEL_X + 16, w = W - PANEL_X - 32;
  text(ctx, "CHOOSE THE CAST", x, 86, 21, GOLD, "left", 900);
  const spot = SPOTS[state.spotIdx];
  text(ctx, spot.name + " · " + spot.depth, x, 112, 17, INK, "left", 800);
  text(ctx, "BAIT — priced per cast", x, 138, 15, MUTED, "left", 800);
  BAITS.forEach((b, i) => {
    const y = 168 + i * 26;
    const sel = i === state.baitIdx;
    if (sel) { rr(ctx, x - 6, y - 12, w + 12, 25, 7); ctx.fillStyle = "rgba(184,134,11,0.4)"; ctx.fill(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; rr(ctx, x - 6, y - 12, w + 12, 25, 7); ctx.stroke(); }
    text(ctx, (sel ? "▶ " : "   ") + b.name, x, y + 1, 16, sel ? "#ffe9a8" : INK, "left", sel ? 900 : 600);
    text(ctx, b.cost + "", x + w, y + 1, 16, sel ? GOLD : MUTED, "right", 800);
    state.buttons.push({ x: x - 6, y: y - 12, w: w + 12, h: 25, action: "bait:" + i });
  });
  let y = 168 + 12 * 26 + 10;
  text(ctx, "ROD  " + RODS[state.rodTier].name + "   (R)", x, y, 16, INK, "left", 800); y += 24;
  text(ctx, "LINE  " + LINES[state.lineTier].name, x, y, 16, MUTED, "left", 700); y += 34;
  button(state, ctx, x, y, w, 40, "CHUM WATER  −" + CHUM_COST + (state.chummed ? "  ✓ ON" : "  +bite rate"), "chum", { size: 16 }); y += 50;
  button(state, ctx, x, y, w, 52, "CAST  (SPACE)", "cast", { hot: true, size: 22 });
}
function drawAimPanel(state, ctx) {
  const x = PANEL_X + 16, w = W - PANEL_X - 32;
  text(ctx, "PLACE THE CAST", x, 92, 22, GOLD, "left", 900);
  text(ctx, SPOTS[state.spotIdx].name, x, 124, 18, INK, "left", 800);
  text(ctx, BAITS[state.baitIdx].name + "  −" + BAITS[state.baitIdx].cost, x, 150, 16, MUTED);
  const bx = x, by = 210, bw = w, bh = 34;
  rr(ctx, bx, by, bw, bh, 8); ctx.fillStyle = "#12263c"; ctx.fill();
  ctx.fillStyle = "rgba(61,220,116,0.85)"; ctx.fillRect(bx + bw * 0.62, by, bw * 0.24, bh);
  const px = bx + bw * state.cast.power / 100;
  ctx.fillStyle = "#fff"; ctx.fillRect(px - 3, by - 8, 6, bh + 16);
  text(ctx, "POWER " + Math.round(state.cast.power), x, by + 66, 20, INK, "left", 900);
  text(ctx, "Green zone = the spot's heart.", x, by + 98, 16, MUTED);
  text(ctx, "SPACE / CLICK to cast.", x, by + 124, 17, GOLD, "left", 800);
  button(state, ctx, x, by + 160, w, 52, "CAST!", "launch", { hot: true, size: 22 });
}
function drawWaitPanel(state, ctx) {
  const x = PANEL_X + 16, w = W - PANEL_X - 32;
  text(ctx, state.phase === "bite" ? "STRIKE NOW!" : "WATCH THE BOBBER", x, 92, 22, state.phase === "bite" ? "#ff6b5e" : GOLD, "left", 900);
  text(ctx, SPOTS[state.spotIdx].name + " · " + (state.timeName || ""), x, 126, 17, INK, "left", 800);
  text(ctx, "Bait: " + BAITS[state.baitIdx].name, x, 154, 16, MUTED);
  if (state.chummed) text(ctx, "Chum slick working ✓", x, 180, 16, "#5fd68a", "left", 800);
  text(ctx, "When it plunges: SPACE.", x, 224, 17, INK, "left", 800);
  text(ctx, "Too slow and it is gone.", x, 250, 16, MUTED);
}
function drawFightPanel(state, ctx) {
  const x = PANEL_X + 16, w = W - PANEL_X - 32;
  const f = state.fight;
  const band = tensionBand(f.tension);
  text(ctx, f.species.name.toUpperCase(), x, 86, 19, INK, "left", 900);
  const rar = RARITY[f.species.rarity];
  text(ctx, rar.label + " · ~" + f.weightKg.toFixed(1) + " kg", x, 112, 16, rar.frame, "left", 900);
  text(ctx, "TENSION " + Math.round(f.tension) + "%", x, 156, 34, band.colour, "left", 900);
  text(ctx, "— " + band.word, x, 190, 20, band.colour, "left", 900);
  const bx = x, by = 216, bw = w, bh = 30;
  rr(ctx, bx, by, bw, bh, 8); ctx.fillStyle = "#12263c"; ctx.fill();
  const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  grad.addColorStop(0, "#3ddc74"); grad.addColorStop(0.55, "#ffd23d"); grad.addColorStop(0.8, "#ff9f2e"); grad.addColorStop(1, "#ff3b30");
  ctx.save(); rr(ctx, bx, by, bw, bh, 8); ctx.clip();
  ctx.fillStyle = grad; ctx.fillRect(bx, by, bw * Math.min(1, f.tension / 100), bh);
  ctx.restore();
  ctx.fillStyle = "#fff"; ctx.fillRect(bx + bw * 0.92 - 2, by - 6, 4, bh + 12);
  text(ctx, "snap line", bx + bw * 0.92, by + bh + 16, 13, MUTED, "center", 700);
  text(ctx, "DISTANCE " + Math.max(0, Math.round(f.distance)) + " m", x, 300, 19, INK, "left", 800);
  rr(ctx, x, 322, w, 16, 6); ctx.fillStyle = "#12263c"; ctx.fill();
  ctx.fillStyle = "#4db8ff"; rr(ctx, x, 322, w * Math.max(0, 1 - f.distance / 110), 16, 6); ctx.fill();
  const lines = [
    ["HOLD SPACE", "reel — tension climbs"],
    ["RELEASE", "ease — cools, ground lost"],
    ["A / D", "steer against its runs"],
    ["C", "cut — lose catch, save rod"]
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, x, 376 + i * 34, 15, GOLD, "left", 900);
    text(ctx, v, x + 104, 376 + i * 34, 14, MUTED);
  });
  button(state, ctx, x, 530, w, 48, "HOLD TO REEL", "reel-hold", { hot: f.tension < 78, size: 19 });
  button(state, ctx, x, 590, w, 42, "CUT LINE  (C)", "cut", { size: 16 });
}
function drawLandedPanel(state, ctx) {
  const x = PANEL_X + 16, w = W - PANEL_X - 32;
  const e = state.landedEntry, sp = state.landedSpecies;
  text(ctx, "LANDED!", x, 92, 30, GOLD, "left", 900);
  text(ctx, e.name, x, 132, 20, INK, "left", 900);
  text(ctx, RARITY[sp.rarity].label + " · " + e.kg.toFixed(1) + " kg", x, 160, 17, RARITY[sp.rarity].frame, "left", 900);
  text(ctx, "Worth " + fmt(e.price) + " ledger", x, 196, 19, INK, "left", 800);
  text(ctx, "Catch " + state.ledger.totalCaught + " counted ✓", x, 226, 16, "#5fd68a", "left", 800);
  button(state, ctx, x, 270, w, 50, "SELL NOW  +" + fmt(e.price) + "  (S)", "sell-now", { hot: true, size: 18 });
  button(state, ctx, x, 334, w, 50, "HOLD FOR SHOP  +" + fmt(e.price * 1.25) + "  (H)", "hold", { size: 17 });
  text(ctx, "Held fish sell at the day-end", x, 414, 15, MUTED);
  text(ctx, "shop for +25%. Storm permitting.", x, 436, 15, MUTED);
}
function drawShopPanel(state, ctx) {
  const x = PANEL_X + 16, w = W - PANEL_X - 32;
  text(ctx, "HARBOUR SHOP", x, 86, 22, GOLD, "left", 900);
  text(ctx, "Ledger " + fmt(state.ledger.balance), x, 116, 18, INK, "left", 800);
  let y = 150;
  for (const offer of shopOffers(state)) {
    const afford = state.ledger.balance >= offer.price;
    button(state, ctx, x, y, w, 54, offer.label + "  −" + fmt(offer.price) + "  (" + offer.key + ")", "buy:" + offer.kind, { size: 16, hot: false });
    text(ctx, offer.note + (afford ? "" : " · cannot afford"), x + 4, y + 72, 14, afford ? MUTED : "#ff9a8a");
    y += 96;
  }
  button(state, ctx, x, 520, w, 56, state.storm.day >= 7 ? "FINAL LEDGER  (N)" : "NEXT DAY  (N)", "next-day", { hot: true, size: 20 });
}
function drawRightPanel(state, ctx) {
  ctx.fillStyle = "#0a1a2c"; ctx.fillRect(PANEL_X, 58, W - PANEL_X, 686 - 58);
  ctx.fillStyle = "rgba(255,210,61,0.5)"; ctx.fillRect(PANEL_X, 58, 2, 686 - 58);
  if (state.phase === "choose") drawChoosePanel(state, ctx);
  else if (state.phase === "aim") drawAimPanel(state, ctx);
  else if (state.phase === "cast" || state.phase === "wait" || state.phase === "bite") drawWaitPanel(state, ctx);
  else if (state.phase === "fight") drawFightPanel(state, ctx);
  else if (state.phase === "landed") drawLandedPanel(state, ctx);
  else if (state.phase === "log" || state.phase === "done") drawShopPanel(state, ctx);
}

// ---- harbour map (choose phase) ----
function drawMap(state, ctx) {
  const x = 44, y = 84, w = 864, h = 578;
  panel(ctx, x, y, w, h);
  text(ctx, "THE DROWNED HARBOUR — pick a spot (1–6 or click)", x + 26, y + 34, 21, GOLD, "left", 900);
  const frac = dayFrac(state.storm);
  const time = state.timeName || timeOfDay(frac);
  // tide clock
  const cx = x + w - 96, cy = y + 104;
  ctx.strokeStyle = "rgba(160,200,230,0.7)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy, 52, 0, 7); ctx.stroke();
  const ang = -Math.PI / 2 + frac * Math.PI * 2;
  ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * 42, cy + Math.sin(ang) * 42); ctx.stroke();
  text(ctx, time.toUpperCase(), cx, cy + 76, 17, INK, "center", 900);
  text(ctx, tideLabel(frac), cx, cy + 98, 14, MUTED, "center", 800);
  // chart water + coast
  const mx = x + 26, my = y + 66, mw = w - 210, mh = h - 150;
  rr(ctx, mx, my, mw, mh, 12);
  const g = ctx.createLinearGradient(0, my, 0, my + mh);
  g.addColorStop(0, "#17455e"); g.addColorStop(1, "#0a2a42");
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); rr(ctx, mx, my, mw, mh, 12); ctx.clip();
  ctx.fillStyle = "rgba(64,52,36,0.95)";
  ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + mw * 0.52, my); ctx.lineTo(mx + mw * 0.34, my + mh * 0.34);
  ctx.lineTo(mx + mw * 0.1, my + mh * 0.5); ctx.lineTo(mx, my + mh * 0.72); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(140,200,235,0.35)"; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.ellipse(mx + mw * 0.55, my + mh * 0.55, i * 74, i * 44, 0, 0, 7); ctx.stroke(); }
  SPOTS.forEach((spot, i) => {
    const sx = mx + spot.x * mw, sy = my + spot.y * mh;
    const sel = i === state.spotIdx;
    const known = state.discovered[i];
    if (sel) { ctx.strokeStyle = GOLD; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(sx, sy, 30 + Math.sin(state.t * 4) * 3, 0, 7); ctx.stroke(); }
    ctx.fillStyle = sel ? GOLD : "#e8f2f8";
    ctx.beginPath(); ctx.arc(sx, sy, 15, 0, 7); ctx.fill();
    text(ctx, known ? String(i + 1) : "?", sx, sy + 1, 16, "#0b1622", "center", 900);
    rr(ctx, sx - 62, sy + 22, 124, 28, 7); ctx.fillStyle = "rgba(7,17,29,0.9)"; ctx.fill();
    text(ctx, spot.short, sx, sy + 37, 15, sel ? GOLD : INK, "center", 900);
    state.buttons.push({ x: sx - 34, y: sy - 34, w: 68, h: 92, action: "spot:" + i });
  });
  ctx.restore();
  const spot = SPOTS[state.spotIdx];
  text(ctx, spot.name + " — " + spot.note, x + 26, y + h - 52, 17, INK, "left", 800);
  text(ctx, "Spots and times change what bites. Dawn, dusk and night each keep their own ledger.", x + 26, y + h - 24, 15, MUTED);
}

// ---- day-end log: what the day was worth ----
function drawLog(state, ctx) {
  const x = 44, y = 84, w = 864, h = 578;
  panel(ctx, x, y, w, h);
  const done = state.phase === "done";
  text(ctx, done ? "THE FINAL LEDGER — 7 DAYS" : "DAY " + state.storm.day + " LOG — WHAT THE DAY WAS WORTH", x + 26, y + 36, 23, GOLD, "left", 900);
  const rows = state.ledger.dayLog.slice(-9);
  let ry = y + 84;
  text(ctx, "SPECIES", x + 26, ry, 15, MUTED, "left", 900);
  text(ctx, "WEIGHT", x + 470, ry, 15, MUTED, "right", 900);
  text(ctx, "PRICE", x + 640, ry, 15, MUTED, "right", 900);
  text(ctx, "RARITY", x + w - 26, ry, 15, MUTED, "right", 900);
  ry += 16;
  ctx.fillStyle = "rgba(255,210,61,0.4)"; ctx.fillRect(x + 26, ry, w - 52, 2);
  for (const e of rows) {
    ry += 38;
    text(ctx, e.name, x + 26, ry, 18, INK, "left", 700);
    text(ctx, e.kg.toFixed(1) + " kg", x + 470, ry, 18, MUTED, "right", 700);
    text(ctx, fmt(e.price), x + 640, ry, 18, "#ffe9a8", "right", 800);
    text(ctx, e.rarity.toUpperCase(), x + w - 26, ry, 15, RARITY[e.rarity].frame, "right", 900);
  }
  if (!rows.length) text(ctx, "Nothing landed. The storm keeps the page blank.", x + 26, ry + 44, 18, MUTED);
  const dayValue = state.ledger.dayLog.reduce((s, e) => s + e.price, 0);
  const held = heldValue(state.ledger);
  ry = y + h - 150;
  ctx.fillStyle = "rgba(255,210,61,0.4)"; ctx.fillRect(x + 26, ry - 24, w - 52, 2);
  text(ctx, "Day's catch " + state.ledger.dayLog.length + " · worth " + fmt(dayValue) + " · held for shop " + fmt(held) + " (+" + fmt(held * 0.25) + " bonus)", x + 26, ry, 18, INK, "left", 800);
  text(ctx, "YOUR LEDGER " + fmt(state.ledger.balance) + "    RIVAL " + fmt(state.rival.balance) + " — " + gapText(state.ledger.balance, state.rival.balance), x + 26, ry + 36, 20, GOLD, "left", 900);
  text(ctx, done
    ? (state.ledger.balance >= state.rival.balance ? "The harbour is yours. Best: " + state.ledger.bestName + " " + state.ledger.bestKg.toFixed(1) + " kg. ENTER — cast again." : "The rival takes the harbour. Best: " + state.ledger.bestName + " " + state.ledger.bestKg.toFixed(1) + " kg. ENTER — cast again.")
    : "S — sell held at shop +25% · B/L/G — shop (right) · N — next day before the storm", x + 26, ry + 68, 16, MUTED, "left", 700);
  if (!done) button(state, ctx, x + 26, y + h - 62, 330, 42, "SELL HELD  +" + fmt(held * 1.25) + "  (S)", "sell-shop", { hot: held > 0, size: 17 });
}

export function draw(state, ctx) {
  state.buttons = [];
  ctx.fillStyle = "#07111d"; ctx.fillRect(0, 0, W, H);
  drawScene(state, ctx);
  const tip = rodTip(state);
  drawLineAndCatch(state, ctx, tip);
  if (state.phase === "choose") drawMap(state, ctx);
  if (state.phase === "log" || state.phase === "done") drawLog(state, ctx);
  drawRightPanel(state, ctx);
  drawHud(state, ctx);
  drawCountStrip(ctx);
  if (state.message && state.messageT > 0) {
    const wdt = Math.max(340, state.message.length * 11 + 48);
    rr(ctx, (PANEL_X - wdt) / 2, 74, wdt, 46, 12);
    ctx.fillStyle = "rgba(7,17,29,0.92)"; ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; rr(ctx, (PANEL_X - wdt) / 2, 74, wdt, 46, 12); ctx.stroke();
    text(ctx, state.message, PANEL_X / 2, 98, 19, "#ffe9a8", "center", 800);
  }
  if (state.phase === "choose" && state.storm.day === 1 && state.ledger.totalCaught === 0 && !state.shot) {
    // first-frame invitation, kept off the water's centre
  }
}
