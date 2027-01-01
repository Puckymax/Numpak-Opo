import test from 'node:test'
import assert from 'node:assert/strict'
import { makeCrossing } from './src/crossings.mjs'

const road = (x) => [x, x * 0.75, 0.8, 0.6]
const advance = (c, seconds, traffic = []) => {
  for (let i = 0; i < seconds * 100; i++) c.update(0.01, traffic, 500, 500, 1)
}

test('green, amber, red, and a complete round trip on foot', () => {
  const c = makeCrossing(8, road, 0)
  const start = c.walkers.map((w) => w.s)
  assert.equal(c.light, 0)
  advance(c, 18)
  assert.equal(c.light, 1)
  advance(c, 3)
  assert.equal(c.light, 2)
  assert.deepEqual(
    c.walkers.map((w) => w.s),
    start,
  )
  advance(c, 15)
  assert.equal(c.light, 0)
  assert.deepEqual(
    c.walkers.map((w) => w.s),
    start.map((x) => -x),
  )
  advance(c, 35)
  assert.deepEqual(
    c.walkers.map((w) => w.s),
    start,
  )
})

test('both directions leave front bumper behind the line, committed drivers exit', () => {
  const c = makeCrossing(8, road, 0)
  const car = { X: -20, spd: 9, half: 2.17 }
  assert.equal(c.distance(car), Infinity)
  advance(c, 18)
  for (const dir of [-1, 1])
    for (const half of [0.95, 2.17, 4.2]) {
      const v = { X: -dir * 20, spd: dir * 9, half }
      v.X += dir * c.distance(v)
      assert.ok(Math.abs(Math.abs(v.X) / 0.8 - half - 3.6) < 1e-6)
      assert.ok(c.distance(v) < 1e-6)
      v.X += dir
      assert.equal(c.distance(v), Infinity)
    }
})

test('a blocked crossing holds red until pedestrians have cleared it', () => {
  const c = makeCrossing(8, road, 0)
  advance(c, 40, [{ X: 4, half: 4.2 }])
  assert.equal(c.light, 2)
  assert.ok(c.walkers.every((w) => !w.walking))
  advance(c, 5)
  const p = c.walkers[0]
  assert.ok(p.walking)
  assert.ok(c.blocks(...c.at(p.d, p.s).slice(0, 2), 1))
  const s = p.s
  c.update(0.01, [], 0, 0, 2)
  assert.equal(p.s, s)
  advance(c, 15)
  assert.equal(c.light, 0)
})

test('even on green, a queue must leave space for the entire vehicle beyond the zebra crossing', () => {
  const c = makeCrossing(8, road, 0)
  for (const dir of [-1, 1])
    for (const half of [0.95, 1.47, 2.17, 4.18]) {
      const car = { X: -20 * dir, spd: dir * 8, half }
      const clear = 20 + 0.8 * (half + 2)
      const limit = c.distance(car, clear - 0.1)
      assert.ok(Math.abs(limit - (20 - 0.8 * (half + 3.6))) < 1e-6)
      car.X += dir * limit
      assert.ok(c.distance(car, clear - limit - 0.1) < 1e-6)
      assert.equal(c.distance(car, clear - limit + 0.1), Infinity)
      car.X += dir * 0.2
      assert.equal(c.distance(car, 0), Infinity)
    }
})

test('a becak waiting to respawn cannot hold pedestrians on red', () => {
  const c = makeCrossing(8, road, 0)
  advance(c, 36, [{ X: 0, half: 1.49, returnIn: 15 }])
  assert.equal(c.light, 0)
})
