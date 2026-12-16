// From site/: npx esbuild src/sticker/headless.ts --bundle --platform=node --format=esm --outfile=/tmp/sticker.mjs && node /tmp/sticker.mjs
import assert from "node:assert/strict";
import { rng, seedFromString } from "../h2h/data";
import { BankShot, KICKS, pitches } from "./bank";
import { SquadDrop, capacity, tiers } from "./drop";

function kick(sim: BankShot, angle: number) {
  sim.shoot(angle);
  for (let i = 0; i < 300 && sim.flight && !sim.result; i++) sim.step();
}

// Each pitch must be solvable for three stars with the normal keyboard increments.
for (const level of pitches.keys()) {
  const angles = Array.from({ length: 109 }, (_, i) => (i - 54) * .025);
  const solved = angles.some(first => {
    const opening = new BankShot(level);
    kick(opening, first);
    if (opening.stars === 3) return true;
    if (!opening.lit.size) return false;
    return angles.some(second => {
      const attempt = new BankShot(level);
      kick(attempt, first);
      kick(attempt, second);
      return attempt.stars === 3 && attempt.open;
    });
  });
  assert.ok(solved, `No two-kick solution on pitch ${level + 1}`);
}

const locked = new BankShot(1);
locked.preview(-.65);
assert.equal(locked.lit.size, 0);
for (let i = 0; i < KICKS; i++) kick(locked, 0);
assert.equal(locked.result, "miss");
assert.equal(locked.stars, 0);

const drop = new SquadDrop(() => 0);
drop.drop(62);
drop.drop(62);
for (let i = 0; i < 120; i++) drop.step();
assert.equal(drop.charge, 1, "A second input during the cooldown must not drop another player");
assert.equal(drop.pieces.length, 5);
assert.ok(drop.score > 0);
drop.clearSmallest();
assert.equal(drop.pieces.length, 5, "Clear needs a full charge");
drop.charge = capacity;
drop.clearSmallest();
assert.equal(drop.charge, 0);
assert.ok(drop.pieces.length && drop.pieces.every(p => p.tier !== 0));

// A fresh drop passes through the line safely; a settled stack over it ends the round.
const stacked = new SquadDrop();
stacked.pieces = [6, 5, 6, 5].map((tier, i) => ({
  tier, x: 220, y: 474 - i * 135, vx: 0, vy: 0, age: 0,
}));
for (let i = 0; i < 120; i++) stacked.step();
assert.equal(stacked.result, null);
for (let i = 0; i < 180; i++) stacked.step();
assert.equal(stacked.result, "full");

// Play a full daily run, using only the visible numbers and the exposed clear action.
const daily = new SquadDrop(rng(seedFromString("squad-drop-2026-12-16")));
for (let move = 0; move < 175 && !daily.result; move++) {
  const match = daily.pieces.filter(p => p.tier === daily.current).sort((a, b) => a.y - b.y)[0];
  if (daily.pieces.some(p => p.y < 180)) daily.clearSmallest();
  daily.drop(match?.x ?? [85, 215, 360][daily.current]);
  for (let i = 0; i < 90; i++) daily.step();
}
assert.equal(daily.result, "cup");
assert.ok(daily.pieces.some(p => p.tier === tiers.length - 1));
console.log(`Solved ${pitches.length} pitches, completed Squad Drop with ${daily.score} points.`);
