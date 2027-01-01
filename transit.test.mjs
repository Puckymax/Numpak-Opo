import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { makeCrossing } from './src/crossings.mjs'
import { service, track, trainMotion, trainLength, coachPitch } from './src/transit-sim.mjs'

const road = (x, s = 0) => [x, s, 1, 0]
test('each stand needs a stopped becak and only awards one completed trip at its destination', () => {
  const trips = service(road)
  assert.equal(trips.points.length, 4)
  let completed = 0
  for (const point of trips.points) {
    const [x, z] = point.start,
      [u, v] = point.finish
    trips.act(x, z, 2, 0)
    trips.act(x, z + 9, 0, 0)
    assert.equal(trips.ride, null)
    trips.act(x, z, 0, 0)
    assert.equal(trips.ride, point)
    trips.act(x, z, 0, 0)
    trips.act(u, v, -1, 0)
    assert.equal(trips.ride, point)
    trips.act(u, v, 0, 0)
    assert.equal(trips.status(u, v, 0).count, ++completed)
    assert.equal(trips.ride, null)
    assert.notEqual(trips.status(x, z, 5).target, point)
    assert.equal(trips.status(x, z, 41).target, point)
  }
})
test('reset cancels the fare with no credit or cooldown', () => {
  const trips = service(road)
  trips.act(148, 0, 0, 0)
  assert.equal(trips.ride.end, 'Pasar Pon')
  trips.cancel()
  assert.equal(trips.status(148, 0, 1).count, 0)
  assert.equal(trips.status(148, 0, 1).label, 'Ngarsopuro')
})
test('rail interpolation follows Solo curves and preserves bogie spacing', () => {
  const rail = track(JSON.parse(readFileSync('assets/solo.json')).rails[0])
  for (let s = 26; s < rail.length - 26; s += 0.5) {
    const [x, z] = rail.at(s)
    assert.ok(Math.abs(rail.project(x, z).s - s) < 1e-6)
    const [u, v] = rail.at(s + coachPitch)
    assert.ok(Math.abs(Math.hypot(x - u, z - v) - coachPitch) < 0.05)
  }
})
const straight = track([
  [0, 7],
  [1000, 7],
])
function run(train, seconds, crossing, x = 850, z = 100) {
  for (let i = 0; i < seconds * 100; i++) {
    train.advance(0.01, x, z, 1)
    crossing?.update(0.01, [], x, z, 1)
  }
}
test('train brakes before a player and blocks the entire consist until it passes', () => {
  const train = trainMotion(straight, [], 100)
  run(train, 12, null, 132, 7)
  assert.ok(Math.abs(train.front - 130) < 0.1)
  assert.ok(train.blocks(129, 7, 1))
  assert.ok(train.blocks(131 - trainLength, 7, 1))
  assert.ok(!train.blocks(110, 2, 1))
  run(train, 13)
  assert.ok(!train.blocks(132, 7, 1))
})
test('walkers already on the zebra crossing have priority, then the train departs', () => {
  const c = makeCrossing(212, road, 0, 10.3)
  const train = trainMotion(straight, [c], 181)
  run(train, 5, c)
  assert.ok(c.inProgress)
  assert.ok(train.front <= 200)
  run(train, 14, c)
  assert.ok(train.front > 204 + trainLength)
  assert.ok(!c.inProgress)
})
test('walkers wait outside the track until the last carriage clears', () => {
  const c = makeCrossing(212 - 1, road, 0, 10.3)
  for (let i = 0; i < 2100; i++) c.update(0.01, [], 0, 0, 1)
  const train = trainMotion(straight, [c], 190)
  run(train, 6, c)
  assert.equal(c.inProgress, false)
  run(train, 4, c)
  assert.equal(c.inProgress, true)
})
