# TIDE LEDGER — Ease at 85% or Snap: 48 Species, 6 Spots, 7 Days to Storm

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Azazil1666/tide-ledger-game/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Azazil1666/tide-ledger-game/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Entered in [the competition on make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200).

**48 SPECIES · 6 SPOTS · 4 RODS · 12 BAITS · 7 DAYS · STORM COMING**

A complete fishing game on a lantern pier in a drowned harbour. Seven days, one
storm wall closing in, one rival salvage boat racing your ledger. Every cast is a
priced bet: pick the spot, the bait and the rod, place the cast, strike the bite,
then read the golden tension line home — green, amber, red — easing when it sings
and reeling when it slackens. Mashing snaps the line.

## What is in the game

- **Water, line, catch, counted** — painted dusk harbour, a taut golden line from
  rod tip to a breaching catch, a catch counter and ledger balance in every frame.
- **Log and shop** — each day ends at storm landfall with a log of species, weights
  and prices: what the day was worth, beside the rival's total. Sell held fish at
  the shop for +25%, buy rods, line upgrades and golden bait.
- **Spots and times matter** — Lantern Pier, the Wreck, Kelp Beds, Bell Tower, the
  Channel and the Deep Hole on a harbour map; a tide clock runs dawn → day → dusk →
  night and each hour keeps its own species table.
- **Gear changes the cast** — 4 rods (power, tension tolerance), 12 priced baits
  (species tables), 3 line strengths. Chum the water −40 for faster bites; golden
  bait 120 for legendary odds; cut the line to save the rod.
- **A catch that needs reading** — tension % meter, runs you steer against with
  A/D, surges that punish holding on. 48 hand-drawn canvas species with distinct
  silhouettes, colours and rarity frames; legendaries glow.
- **Rival and deadline** — the rival boat's ledger ticks beside yours with the gap
  in plain text; the storm countdown ends every day.

## How to play

Keyboard and mouse. `1–6` spot · `Q/E` bait · `R` rod · `H` chum −40 ·
`SPACE` cast, place power in the green, strike on **BITE!** · hold `SPACE` (or
mouse) to reel, release to ease · `A/D` or arrows steer against runs · `C` cut
line · `S` sell now / at shop · `H` hold for shop · `B/L/G` buy in shop ·
`N` next day. Clicking works for spots, baits, buttons and casting.

Deterministic seed via `?seed=` (default 7). Screenshot states:
`?shot=cover|map|ledger|night&seed=7`.

## Structure

Static files under `game/`, no build step, no network, no external assets.
Source split one job per file: `water.js` (tide + bite tables), `spots.js`
(spots/baits/rods), `species.js` (48 species), `cast.js` (aim + bobber),
`tension.js` (the fight), `ledger.js` (prices + shop), `rival.js` (rival ledger),
`storm.js` (7-day clock), `render.js` (harbour painting + panels), `shots.js`
(staged screenshot states), `main.js` (state machine + input).

Run locally: `node serve.ts`, then open http://localhost:8080
