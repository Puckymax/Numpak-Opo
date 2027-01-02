import test from "node:test";
import assert from "node:assert/strict";
import {
  trailRevs,
  trailIndicator,
  trailTop,
  hornClip,
  layers,
} from "./src/sfx.mjs";
import { trailDrive, suspension } from "./src/trail-motion.mjs";

test("Trail • enam rasio, perpindahan gigi dan tarikan gigi rendah", () => {
  assert.equal(trailIndicator(0), "N");
  assert.equal(trailIndicator(-1), "R");
  for (const [i, k] of [24, 43, 60, 78, 96].entries()) {
    const v = k / 3.6;
    assert.equal(trailIndicator(v - 0.01), String(i + 1));
    assert.equal(trailIndicator(v), String(i + 2));
    assert(trailRevs(v - 0.01) > trailRevs(v));
  }
  assert(trailDrive(3) > 2 * trailDrive(30));
});
test("Trail • tiga putaran CR85, gas, lepas gas dan klakson", () => {
  const clips = new Set();
  for (let k = 0; k <= trailTop; k++) {
    const mix = (gas) => layers(13, k / 3.6, k / trailTop, gas, false);
    const gain = (gas) => mix(gas).reduce((total, [, g]) => total + g, 0);
    assert(gain(true) < 0.75 && gain(true) > gain(false));
    for (const [name, g, rate] of mix(true)) {
      assert(rate > 0.6 && rate < 1.6 && g > 0);
      clips.add(name);
    }
  }
  assert.deepEqual(clips, new Set(["cr85-0", "cr85-1", "cr85-2", "road"]));
  assert.equal(hornClip(13), "klakson-sport");
});
test("Trail • suspensi merespons beban lalu kembali stabil pada 30 dan 120 Hz", () => {
  for (const hz of [30, 120]) {
    const spring = suspension();
    const hold = (a) =>
      Array.from({ length: hz }, () => spring(1 / hz, a)).at(-1);
    assert(hold(7) < -0.03);
    assert(hold(-18) > 0.07);
    assert(Math.abs(hold(0)) < 0.0001);
  }
});
