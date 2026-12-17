// From site/: npx esbuild src/crew/headless.ts --bundle --platform=node --format=esm --outfile=/tmp/crew.mjs && node /tmp/crew.mjs
import assert from "node:assert/strict";
import { Camera, games, Market, neighbors, reward, route, Scarf, stages, Train } from "./rounds";

const earned = new Set<string>();
for (let i = 0; i < stages * 2; i++) {
  for (const game of games) {
    const id = reward(game, i);
    assert.ok(!earned.has(id), `Duplicate stage reward: ${id}`);
    earned.add(id);
  }

  const train = new Train(i);
  const cells = route(train.size, 8301 + i * 73);
  const station = cells.indexOf(train.end);
  for (let j = 1; j < station; j++) {
    const pos = cells[j];
    const exits = neighbors(pos, train.size);
    const target = (1 << exits.indexOf(cells[j - 1])) | (1 << exits.indexOf(cells[j + 1]));
    for (let k = 0; k < 3 && train.tracks[pos] !== target; k++) train.turn(pos);
  }
  assert.equal(train.count, 11);
  assert.equal(train.stars, 3, `Unreachable train par on stage ${i}`);

  const scarf = new Scarf(i);
  const seats = route(scarf.size, 6543 + i * 317);
  for (const seat of seats.slice(1)) assert.ok(scarf.visit(seat));
  assert.equal(scarf.stars, 3);
  assert.equal(new Set(scarf.path).size, scarf.size ** 2);

  const market = new Market(i);
  while (!market.done) {
    market.tick(.5);
    const order = market.orders[market.selected];
    market.serve(order.items[order.served]);
  }
  assert.equal(market.stars, 3, `Unreachable quota on stage ${i}`);

  const camera = new Camera(i);
  for (const [beat, time] of camera.beats.entries()) {
    camera.tick(beat * camera.length + time - camera.elapsed);
    const { x, y } = camera.subject;
    assert.equal(camera.snap(x, y), 100);
    assert.equal(camera.snap(x, y), undefined);
  }
  assert.equal(camera.score, 300);
  assert.equal(camera.stars, 3);
}

const train = new Train(0);
train.turn(train.start);
train.turn(train.end);
assert.equal(train.turns, 0);
for (let i = 0; i < train.budget; i++) train.turn(0);
assert.ok(train.done && !train.won);

const scarf = new Scarf(0);
const [start, second, third] = route(scarf.size, 6543);
assert.ok(!scarf.visit(0), "An invalid first step must not pop the starting seat");
assert.ok(scarf.visit(second) && scarf.visit(third));
assert.ok(!scarf.visit(start), "Can't cross a route");
assert.ok(scarf.visit(second));
assert.equal(scarf.rewinds, 1);
scarf.elapsed = scarf.limit;
assert.ok(scarf.done && !scarf.visit(third));

const late = new Camera(6);
late.tick(late.length);
assert.equal(late.marks[0], 0, "Missing a scene must use its exposure");
assert.equal(late.snap(late.subject.x, late.subject.y), 0, "Timing matters even with perfect aim");
late.tick(late.length + late.beats[2]);
assert.equal(late.snap(0, 0), 0, "An off-center shot must miss");
assert.ok(late.done && !late.won);

const slow = new Market(11);
for (let i = 0; i < 60 && !slow.done; i++) slow.tick(.5);
assert.ok(slow.done && !slow.won && slow.mistakes === 5);
const wrong = new Market(0);
const ticket = wrong.orders[0];
const wrongDish = (ticket.items[0] + 1) % 7;
for (let i = 0; i < 4; i++) wrong.serve(wrongDish);
assert.equal(ticket.served, 0);
assert.equal(wrong.hearts, 1);
assert.equal(wrong.done, false);
wrong.serve(wrongDish);
assert.ok(wrong.done && !wrong.won);
assert.equal(wrong.hearts, 0);

const comeback = new Market(0);
for (let i = 0; i < 4; i++) comeback.serve(wrongDish);
while (!comeback.done) {
  comeback.tick(.5);
  const order = comeback.orders[comeback.selected];
  comeback.serve(order.items[order.served]);
}
assert.equal(comeback.stars, 1, "A win on the last heart must still award bronze");

console.log(`Completed ${games.length * stages * 2} stages with gold and ${earned.size} distinct rewards.`);
