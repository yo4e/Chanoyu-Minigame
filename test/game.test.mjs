import test from "node:test";
import assert from "node:assert/strict";
import { createGame } from "../src/game.js";

const still = () => [0, 0];
const wave = (radius, hz) => t => [0, radius * Math.sin(2 * Math.PI * hz * t)];
const circle = (radius, hz) => t => [
  radius * Math.cos(2 * Math.PI * hz * t),
  radius * Math.sin(2 * Math.PI * hz * t)
];

// Seconds relative to the start of each gesture. Every phase uses a single
// continuous drag so crossing a boundary never requires an extra tap.
function play({ fps = 60, mix = circle(.35, .5), whisk = wave(.28, 2.5), smooth = circle(.26, .5) } = {}) {
  const game = createGame();
  for (let i = 0; i <= 28 * fps; i++) {
    const t = i / fps;
    const pos = t < 5 ? mix(t) : t < 23 ? whisk(t - 5) : t < 28 ? smooth(t - 23) : still();
    game[i ? "move" : "down"](...pos, 1000 * t);
  }
  return game;
}

function score(options) {
  const game = play(options);
  game.move(0, -.16, 28100);
  return game.up(0, -.32, 28200).result;
}

test("only a press starts the host clock; timeout and the result are final", () => {
  const g = createGame();
  g.move(0, 0, 100000);
  g.up(0, 0, 100001);
  assert.equal(g.tick(110000).elapsed, 0);
  assert.equal(g.state.result, null);
  g.down(0, 0, 120000);
  for (const [ms, phase] of [[0, "mix"], [5000, "whisk"], [23000, "smooth"], [28000, "finish"]]) {
    assert.equal(g.tick(120000 + ms).phase, phase);
    assert.equal(g.state.progress, 0);
  }
  assert.equal(g.tick(152000).progress, .5);
  assert.equal(g.tick(156000).phase, "done");
  assert.equal(g.state.result.total, 0);
  assert.equal(g.state.progress, 1);
  assert.equal(g.down(0, 0, 160000).elapsed, 36000);
  assert.equal(g.up(0, -.3, 160200).result.total, 0);
});

test("holding still, moving while released and skipped samples earn no points", () => {
  const g = play({ mix: still, whisk: still, smooth: still });
  g.up(0, 0, 29000);
  assert.equal(g.tick(36000).result.total, 0);
  const other = createGame();
  other.down(0, 0, 0);
  other.up(.4, .4, 4000);
  for (let ms = 5000; ms < 30000; ms += 100) other.move(0, ms % 200 ? -.3 : .3, ms);
  assert.equal(other.tick(36000).result.total, 0);
});

test("a steady whisk and a short lift can earn all four scores across frame rates", () => {
  for (const fps of [15, 24, 30, 60, 120, 144]) {
    assert.deepEqual(score({ fps }), { total: 100, mix: 15, rhythm: 35, foam: 35, finish: 15 });
  }
});

test("speed and size affect grain, not just the number of reversals", () => {
  const good = play();
  for (const whisk of [wave(.28, 6), wave(.73, 2.5)]) {
    const g = play({ whisk });
    assert.ok(g.state.coarse > good.state.coarse + .4);
    assert.ok(g.state.foam > .25);
    assert.ok(g.up(0, -.32, 28200).result.total < 75);
  }
  assert.ok(score({ whisk: wave(.28, .7) }).rhythm < 10);
  assert.ok(score({ whisk: wave(.045, 2.5) }).rhythm < 5);
  assert.ok(score({ whisk: circle(.28, 2.5) }).rhythm < 20);
  const uneven = t => wave(.28, Math.floor(t) % 2 ? 5 : 1)(t);
  assert.ok(score({ whisk: uneven }).rhythm < 25);
});

test("irregular timing matters even at otherwise good amplitudes and speeds", () => {
  // Both 150 and 300 ms half-strokes fit the acceptable timing band.
  const alternating = t => {
    const phase = t % .45;
    return [0, phase < .15 ? -.28 + .56 * phase / .15 : .28 - .56 * (phase - .15) / .30];
  };
  assert.ok(score({ whisk: alternating }).rhythm < 32);
  const totals = [24, 30, 60, 120].map(fps => score({ fps, whisk: wave(.28, 6) }).total);
  assert.ok(Math.max(...totals) - Math.min(...totals) <= 3);
});

test("gentle mixing and smoothing matter separately", () => {
  assert.equal(score({ mix: circle(.5, 3) }).mix, 0);
  assert.equal(score({ mix: still }).mix, 0);
  const unsmoothed = score({ smooth: still });
  assert.equal(unsmoothed.rhythm, 35);
  assert.ok(unsmoothed.foam < 30);
  assert.equal(score({ whisk: still }).foam, 0);
});

test("a sweep across the bowl smooths more of the foam than a small local circle", () => {
  const good = score();
  const spot = score({ smooth: t => [.36 + .14 * Math.cos(6*t), .36 + .14 * Math.sin(6*t)] });
  assert.equal(spot.rhythm, good.rhythm);
  assert.ok(spot.foam < good.foam);
});

test("a slow loop of either handedness ending at center also finishes", () => {
  for (const hz of [-.4, .4]) {
    const g = play();
    const loop = circle(.3, hz);
    for (let i = 0; i <= 75; i++) g.move(...loop(i / 30), 28100 + i * 1000 / 30);
    assert.equal(g.up(0, 0, 30900).result.finish, 15);
    assert.equal(g.state.phase, "done");
  }
});

test("no lift or a swipe at the rim misses the finish; a second try is allowed", () => {
  const g = play();
  g.up(0, 0, 28100);
  g.down(.8, 0, 28500);
  assert.equal(g.up(.8, -.32, 28700).result, null);
  assert.equal(g.tick(36000).result.total, 85);
  const retry = play();
  retry.up(0, 0, 28100);
  retry.down(.08, .1, 28500);
  assert.equal(retry.up(.12, -.22, 29100).result.finish, 15);
});
