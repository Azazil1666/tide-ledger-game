// rival.js — the rival salvage boat races your ledger, tick by tick, in plain sight.
export function newRival() { return { balance: 240, caught: 0, timer: 5, lastGain: 0 }; }
export function stepRival(rival, dt, rng, day) {
  rival.timer -= dt;
  if (rival.timer > 0) return 0;
  rival.timer = 9 + rng() * 10;
  const gain = Math.round((6 + rng() * 30) * (1 + day * 0.1));
  rival.balance += gain;
  rival.caught++;
  rival.lastGain = gain;
  return gain;
}
export function gapText(yours, rivalBalance) {
  const gap = yours - rivalBalance;
  if (gap > 0) return "YOU LEAD BY " + gap.toLocaleString("en-GB");
  if (gap < 0) return Math.abs(gap).toLocaleString("en-GB") + " BEHIND";
  return "DEAD LEVEL";
}
