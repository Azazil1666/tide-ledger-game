// ledger.js — every cast is a priced bet: prices, sell-or-hold, the day-end log and shop.
import { RODS, LINES, BAITS } from "./spots.js";

export function priceOf(species, weightKg) {
  const sizeBonus = 1 + Math.max(0, weightKg - species.minKg) * 0.55;
  return Math.max(2, Math.round(species.basePrice * sizeBonus));
}
export function newLedger() {
  return { balance: 300, held: [], dayLog: [], totalCaught: 0, bestKg: 0, bestName: "—" };
}
export function recordCatch(ledger, species, weightKg) {
  const price = priceOf(species, weightKg);
  const entry = { name: species.name, rarity: species.rarity, kg: weightKg, price, speciesId: species.id };
  ledger.held.push(entry);
  ledger.dayLog.push(entry);
  ledger.totalCaught++;
  if (weightKg > ledger.bestKg) { ledger.bestKg = weightKg; ledger.bestName = species.name; }
  return entry;
}
export function heldValue(ledger) { return ledger.held.reduce((s, e) => s + e.price, 0); }
// Sell now at face price, or hold to the day-end shop where the harbour pays +25%.
export function sellHeld(ledger, atShop) {
  const value = Math.round(heldValue(ledger) * (atShop ? 1.25 : 1));
  ledger.balance += value;
  ledger.held = [];
  return value;
}
export function spend(ledger, amount) {
  if (ledger.balance < amount) return false;
  ledger.balance -= amount;
  return true;
}
export function shopOffers(state) {
  const offers = [];
  const nextRod = RODS[state.rodTier + 1];
  if (nextRod) offers.push({ key: "B", label: "Buy " + nextRod.name, price: nextRod.price, note: nextRod.note, kind: "rod" });
  const nextLine = LINES[state.lineTier + 1];
  if (nextLine) offers.push({ key: "L", label: "Buy " + nextLine.name, price: nextLine.price, note: "holds red longer", kind: "line" });
  offers.push({ key: "G", label: "Golden Bait ×1", price: BAITS[11].cost, note: "legendary odds, one cast", kind: "golden" });
  return offers;
}
export function fmt(n) { return Math.round(n).toLocaleString("en-GB"); }
