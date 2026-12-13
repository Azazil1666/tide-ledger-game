// tension.js — the fight: read the golden line, ease when it sings, reel when it slackens.
export function newFight(species, weightKg, rod, line, spotRisk) {
  const rarityBoost = { common: 0.7, uncommon: 1, rare: 1.35, legendary: 1.8 }[species.rarity];
  return {
    species, weightKg,
    distance: 62 + weightKg * 4,
    tension: 34,
    strength: (0.55 + weightKg * 0.11) * rarityBoost * spotRisk,
    rod, line,
    runDir: 0, runTimer: 1.6, runLeft: 0,
    steer: 0, overRed: 0, surges: 0, state: "fighting"
  };
}
export function tensionBand(t) {
  if (t < 55) return { word: "SLACK", colour: "#3ddc74" };
  if (t < 78) return { word: "TAUT", colour: "#ffd23d" };
  if (t < 92) return { word: "SINGING", colour: "#ff9f2e" };
  return { word: "LINE SINGING", colour: "#ff3b30" };
}
// input: { reeling, steer:-1|0|1 } · rng drives the runs you must read and answer.
export function stepFight(f, dt, input, rng) {
  if (f.state !== "fighting") return f.state;
  f.runTimer -= dt;
  if (f.runTimer <= 0 && f.runLeft <= 0) {
    f.runDir = rng() < 0.5 ? -1 : 1;
    f.runLeft = 0.9 + rng() * 1.1;
    f.runTimer = 2.0 + rng() * 2.4;
    f.surges++;
  }
  const running = f.runLeft > 0;
  if (running) f.runLeft -= dt;
  const answered = running && input.steer === -f.runDir; // steer against the run
  const wrongWay = running && input.steer === f.runDir;
  const tol = f.rod.tolerance * f.line.strength;
  if (input.reeling) {
    f.distance -= dt * 13 * f.rod.power * (running ? 0.35 : 1);
    f.tension += dt * (running ? 30 : 15) * f.strength / tol;
  } else {
    f.tension -= dt * 26;
    f.distance += dt * (running ? 5.5 : 1.1) * f.strength; // easing gives line back
  }
  if (running) f.tension += dt * (answered ? -14 : wrongWay ? 22 : 13) * f.strength / tol;
  f.steer = input.steer;
  f.tension = Math.max(4, Math.min(118, f.tension));
  f.distance = Math.max(0, Math.min(130, f.distance));
  if (f.tension >= 100) { f.overRed += dt; } else f.overRed = Math.max(0, f.overRed - dt * 2);
  if (f.overRed > 0.38 || f.tension >= 116) f.state = "snapped";
  else if (f.distance <= 0.5) f.state = "landed";
  return f.state;
}
