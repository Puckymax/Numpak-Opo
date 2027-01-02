import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { track } from './src/transit-sim.mjs'
import data from './src/batara-data.json' with { type: 'json' }

const city = JSON.parse(readFileSync('assets/solo.json'))
const tail = track(data.route)
test('3K • every ordered OSM centreline vertex connects to the Sangkrah seam', () => {
  const osm = JSON.parse(gunzipSync(readFileSync('batara-osm.json.gz')))
  const paths = new Map(osm.elements.filter((e) => e.type === 'way').map((e) => [e.id, e]))
  const reach = new Set()
  for (const key of data.ways) {
    const w = paths.get(key)
    assert.equal(w.tags.railway, 'rail')
    assert(!w.tags.service)
    if (reach.size) assert(reach.has(w.nodes[0]) || reach.has(w.nodes.at(-1)))
    for (const n of w.nodes) reach.add(n)
  }
  assert.deepEqual(city.rails[0].at(-1), data.route[0])
  assert.equal(data.gates.length, 78)
  for (const [x, z, w, a, b] of data.gates) {
    assert(tail.project(x, z).distance < 0.01)
    assert(Math.abs(Math.hypot(a, b) - 1) < 0.001 && w > 0)
  }
  assert(Math.abs(tail.length - 31808.68) < 0.1)
  for (const { distance, outline } of data.stations) {
    const [x, z] = tail.at(distance)
    assert(outline.some(([u, v]) => Math.hypot(x - u, z - v) < 21))
    const [a, b] = tail.at(distance - 29),
      [c, d] = tail.at(distance + 29)
    assert(Math.hypot(a - c, b - d) > 57.99)
  }
})

import { bataraNetwork, trainMotion, trainLength } from './src/transit-sim.mjs'
import { platformAt } from './src/foot.mjs'
const network = bataraNetwork(city.rails[0], data)
const { rail, plans } = network
const simulation = () => trainMotion(rail, [], 0, plans.city, network)
test('3K • two cabs, the same six doors and the same physical platforms both ways', () => {
  const t = simulation()
  assert.equal(plans.city.length, 7)
  assert(t.board(0, 'passenger', 'out', true))
  const seen = []
  for (let i = 0; i < 72000; i++) {
    const before = t.front,
      dir = t.direction
    t.advance(0.1, 0, 0, 0)
    if (dir !== t.direction) {
      assert.equal(t.front, before)
      assert.equal(t.speed, 0)
      assert.equal(t.door, 1)
      assert.equal(t.nose, t.front - trainLength)
    }
    if (t.current && seen.at(-1) !== t.current.name) {
      seen.push(t.current.name)
      assert.equal(t.speed, 0)
      const p = platformAt(rail, t.current)
      for (const back of [2.52, 14.48, 19.52, 31.48, 36.52, 48.48]) {
        const [x, z] = rail.at(t.front - back)
        assert(Math.abs(Math.hypot(...p.at(back).map((n, i) => n - [x, z][i])) - 2.53) < 0.1)
        assert(p.sample(...p.at(back)).nearDoor)
      }
    }
  }
  assert.deepEqual(
    seen,
    [...plans.out, ...plans.back.slice(1)].map((p) => p.name),
  )
  assert(t.canLeave && t.progress === 1 && t.leave())
})
test('3K • reverse manual operation brakes before a station and can be resumed from its platform', () => {
  const t = simulation()
  assert(!t.board(4, 'driver', 'back'))
  assert(t.board(0, 'driver', 'back'))
  for (let i = 0; i < 11000 && t.current !== plans.back[1]; i++) t.advance(0.1, 0, 0, 0, 1)
  assert.equal(t.current, plans.back[1])
  for (let i = 0; i < 20; i++) t.advance(0.1, 0, 0, 0)
  assert(t.leave())
  assert(t.boardAt(t.current))
  assert.equal(t.direction, -1)
  assert.equal(t.remaining, plans.back[1].s - plans.back[2].s)
})

import { levelCrossing } from './src/level-crossing.mjs'
test('3K • all barriers close before either cab arrives and reopen only after the tail clears', () => {
  for (const spec of data.gates) {
    const gate = levelCrossing(rail, spec)
    const { x, z, a, b, s, setback } = gate
    for (const direction of [1, -1]) {
      for (let i = -120; i < 155; i++) {
        gate.update(1 / 13.33, { direction, nose: s + i * direction, speed: 13.33 })
        if (i >= -5 && i <= trainLength) {
          assert(gate.warning && gate.amount === 1)
          for (const sign of [-1, 1]) assert(gate.blocks(x + sign * a * setback, z + sign * b * setback, 0.5))
        }
      }
      assert(!gate.warning && gate.amount === 0)
    }
  }
})

test('3K • a long vehicle stops before the arm but can exit a closed crossing', () => {
  const gate = levelCrossing(rail, data.gates[0])
  const { x, z, a, b, setback, s } = gate
  const pos = (d) => [x + a * d, z + b * d]
  const stops = (d, n) => gate.stopsVehicle(...pos(d), ...pos(n), 5, 1.2, Math.atan2(a, b))
  assert(!stops(setback + 5.6, setback + 5.3))
  gate.update(3, { nose: s, direction: 1, speed: 9 })
  assert(stops(setback + 5.6, setback + 5.3))
  assert(stops(-setback - 5.6, -setback - 5.3))
  assert(!stops(0, 1))
  assert(!stops(setback - 0.1, setback + 0.1))
})

import { railPay, railContracts } from './src/rail-duty.mjs'
import { service } from './src/transit-sim.mjs'
import { legacyKey, walletKey } from './src/economy.mjs'

function driveDuty(code, account, delay = 0) {
  const line = simulation()
  assert(line.startDuty(code))
  assert(!line.startDuty(code))
  const { route, round, legs } = railContracts[code]
  const visits = [line.current]
  const go = (dt, input = 1) => line.advance(dt, 0, 0, 0, input)
  for (let i = 0; i < legs; i++) {
    assert(!line.finishDuty(account))
    if (!line.next) {
      assert(line.willReturn)
      go(11.9)
      assert(!line.closeDoors())
      assert(!line.finishDuty(account))
      go(0.2)
      assert(!line.willReturn)
    }
    go(7.9 - line.dwell)
    assert(!line.closeDoors())
    go(0.2 + (i === 0 ? delay : 0))
    assert(line.current && line.door === 1 && line.speed === 0)
    assert(line.closeDoors())
    assert(!line.closeDoors())
    go(0.5)
    assert(line.speed === 0 && line.door === 0.5 && !line.canLeave)
    go(0.5)
    assert(!line.current)
    for (let j = 0; j < 15000 && !line.current; j++) go(0.1)
    assert(line.current)
    visits.push(line.current)
    assert.equal(line.duty.arrivals, i + 1)
  }
  assert.deepEqual(visits, round ? [...plans[route], ...plans[route].slice(0, -1).reverse()] : plans[route])
  go(4.4)
  assert(!line.finishDuty(account))
  assert(!line.leave())
  go(0.2)
  const result = line.finishDuty(account)
  assert(result)
  assert(!line.finishDuty(account))
  assert(line.leave())
  return result
}
for (const code of ['city', 'out', 'back', 'outPP', 'backPP']) {
  test(
    '4C • ' + code + ' requires closed doors at every departure and pays once at the final platform',
    () => {
      const paid = []
      const slip = driveDuty(code, { credit: (s) => paid.push(s) })
      assert.deepEqual(paid, [slip])
      assert.equal(slip.total, code === 'city' ? 90000 : code.endsWith('PP') ? 500000 : 250000)
      assert.equal(slip.stars, 5)
    },
  )
}
test('4C • role lock, emergency brake edge and cancellation preserve free driving', () => {
  const t = simulation()
  assert(!t.startDuty('unknown'))
  assert(t.startDuty('city'))
  t.advance(8.2, 0, 0, 0, 1)
  t.switchRole()
  assert.equal(t.role, 'driver')
  assert(!t.leave())
  assert(t.closeDoors())
  for (const input of [1, 1, 1, 1, 1, 1, -1, 1]) t.advance(1, 0, 0, 0, input)
  assert.equal(t.duty.emergency, 0)
  for (let i = 0; i < 5; i++) t.advance(0.1, 0, 0, 0, -2)
  assert.equal(t.duty.emergency, 1)
  assert(t.cancelDuty())
  assert(!t.cancelDuty())
  t.switchRole()
  assert.equal(t.role, 'passenger')
  for (let i = 0; i < 6000; i++) t.advance(0.1, 0, 0, 0)
  assert.equal(t.current.name, 'Solo Kota')
  assert.equal(t.finishDuty(null), null)
})
test('4C • late arrival and comfort bonuses are independent', () => {
  const late = driveDuty('city', { credit() {} }, 300)
  assert.equal(late.total, 80000)
  assert.equal(late.punctual, 0)
  assert.equal(railPay('city', 600, 1).total, 85000)
  assert.equal(railPay('city', 601, 7).total, 70000)
  assert.equal(railPay('city', 601, 7).stars, 1)
})
test('4C • v1 history, long shifts beyond the last five and invalid receipts', () => {
  const v1 = JSON.stringify({
    balance: 10000,
    count: 1,
    stars: 5,
    history: [{ job: 2, price: 8000, tip: 2000, stars: 5, impacts: 0, detour: false }],
  })
  const map = new Map([[legacyKey, v1]])
  const load = () =>
    service((x, z) => [x, z], { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) })
      .account
  const account = load()
  const slip = driveDuty('outPP', account)
  assert.deepEqual(
    load().data.history.map((i) => i.kind),
    ['rail', 'becak'],
  )
  for (let i = 0; i < 6; i++) account.credit(slip)
  assert.equal(load().data.balance, 3510000)
  assert.equal(load().data.history.length, 5)
  const saved = map.get(walletKey)
  for (const bad of [{ seconds: -1 }, { total: 1 }, { code: '__proto__' }, { emergency: 0.5 }, { plan: 2 }]) {
    assert.throws(() => account.credit({ ...slip, ...bad }))
    assert.equal(map.get(walletKey), saved)
  }
  assert.equal(map.get(legacyKey), v1)
})

test('4C • throttle lock requires departure and clears on braking, arrival, blur or cancellation', () => {
  const t = simulation()
  const go = (seconds, input = 0) => {
    for (let i = 0; i < seconds * 10; i++) t.advance(0.1, 0, 0, 0, input)
  }
  assert(!t.togglePower())
  t.startDuty('city')
  go(9)
  assert(!t.togglePower())
  assert(t.closeDoors())
  go(2)
  assert(!t.togglePower())
  go(2, 1)
  assert(t.togglePower())
  go(10)
  assert(t.speed > 13)
  go(.1, -1)
  assert(!t.powerHeld)
  t.togglePower()
  t.releasePower()
  assert(!t.powerHeld)
  t.togglePower()
  go(230)
  assert.equal(t.current.name, 'Sriwedari')
  assert(!t.powerHeld)
  t.closeDoors()
  go(4, 1)
  t.togglePower()
  t.cancelDuty()
  assert(!t.powerHeld)
})
