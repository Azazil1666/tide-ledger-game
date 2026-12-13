// cast.js — aim, power, and the bobber's flight and rest on the water.
export function newCast() {
  return { power: 0, dir: 1, aim: 0, bobberX: 0, bobberY: 0, vx: 0, vy: 0, flying: false, splash: 0 };
}
// Power needle sweeps 0..100; the sweet zone (62..86) places the bait in the spot's heart.
export function sweepPower(cast, dt) {
  cast.power += cast.dir * dt * 95;
  if (cast.power > 100) { cast.power = 100; cast.dir = -1; }
  if (cast.power < 0) { cast.power = 0; cast.dir = 1; }
}
export function castQuality(power) {
  if (power >= 62 && power <= 86) return 1;
  const d = power < 62 ? 62 - power : power - 86;
  return Math.max(0.25, 1 - d / 55);
}
export function launch(cast, fromX, fromY, power) {
  cast.flying = true;
  cast.bobberX = fromX; cast.bobberY = fromY;
  cast.vx = 190 + power * 4.6;
  cast.vy = -(190 + power * 1.9);
  cast.splash = 0;
}
export function stepBobber(cast, dt, waterY) {
  if (!cast.flying) return false;
  cast.vy += 620 * dt;
  cast.bobberX += cast.vx * dt;
  cast.bobberY += cast.vy * dt;
  if (cast.bobberY >= waterY && cast.vy > 0) {
    cast.bobberY = waterY; cast.flying = false; cast.splash = 1;
    return true; // splashed down
  }
  return false;
}
