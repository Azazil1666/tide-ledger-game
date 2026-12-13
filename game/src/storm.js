// storm.js — seven days, one storm wall closing a little nearer every hour.
export const DAY_SECONDS = 190;
export const TOTAL_DAYS = 7;
export function newStorm() { return { day: 1, left: DAY_SECONDS }; }
export function stepStorm(storm, dt) {
  storm.left -= dt;
  return storm.left <= 0; // true: landfall, the day ends
}
export function dayFrac(storm) { return Math.min(1, Math.max(0, 1 - storm.left / DAY_SECONDS)); }
export function stormClock(left) {
  const s = Math.max(0, Math.ceil(left));
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
export function nextDay(storm) {
  storm.day++;
  storm.left = DAY_SECONDS;
  return storm.day > TOTAL_DAYS;
}
