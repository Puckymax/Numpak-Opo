import test from 'node:test'
import assert from 'node:assert/strict'
import data from './assets/solo.json' with { type: 'json' }
import { junction, arrive, advanceBranch, lane, advanceExit, exitBlocked } from './src/junction.mjs'
import { makeCrossing } from './src/crossings.mjs'
import { linkCorridor, exitPath, teuku, gatot, inner } from './src/corridor.mjs'
import { track, trainMotion } from './src/transit-sim.mjs'

function road(X, s = 0) {
  const m = 41.6 / 140.9,
    a = 1 / Math.hypot(1, m),
    b = m * a
  return [X - s * b, 21.3 + (X - 211.8) * m + s * a, a, b]
}
function setup() {
  const west = makeCrossing(212, road, 5, 10.3),
    east = makeCrossing(353, road, 6, 10.3)
  const side = (west.branch = junction(road, true))
  const flow = linkCorridor(west, east)
  side.flow = side.right.flow = flow
  return { west, east, side, flow }
}
test('Sumbu Gatot Subroto dan Teuku Umar terhubung ke simpul peta dan lintasan tetap mulus', () => {
  const { side } = setup()
  for (const [name, frame] of [
    ['Jenderal Gatot Subroto', gatot],
    ['Teuku Umar', teuku],
  ]) {
    assert(
      data.roads.some(
        ([n, , p]) => n === 'Jl. ' + name && p.some(([x, z]) => x === frame(0)[0] && z === frame(0)[1]),
      ),
    )
  }
  const exit = exitPath(road, lane)
  assert.deepEqual(exit.at(0), road(344, lane))
  for (const path of [exit, side.right.path]) {
    let prev = path.at(-50)
    for (let d = -49.95; d < 50; d += 0.05) {
      const pt = path.at(d)
      assert(Math.abs(Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) - 0.05) < 0.001)
      assert(pt[2] * prev[2] + pt[3] * prev[3] > 0.999)
      prev = pt
    }
  }
  assert(exit.at(50)[1] < exit.at(20)[1])
})
test('Antrean di lajur kiri hanya menahan lajur tersebut dan mengalir lagi setelah kosong', () => {
  const { west, flow } = setup()
  for (let i = 0; i < 110; i++) west.update(0.1, [], 0, 0, null)
  const bus = { X: 190, spd: 9, offset: -4.84, half: 4.18 }
  flow.update([{ X: 228, half: 2, offset: lane, spd: 7, lamps: { speed: 0 } }])
  assert.equal(west.light, 0)
  assert(west.distance(bus) < 10)
  assert.equal(west.distance({ ...bus, offset: inner }), Infinity)
  assert.equal(west.distance({ ...bus, X: 202 }), Infinity)
  flow.update([])
  assert.equal(west.distance(bus), Infinity)
})
test('Gelombang hijau menunggu BST atau rombongan, tetap memberi giliran penyeberang', () => {
  for (const [n, bus, hold] of [
    [1, false, false],
    [2, false, true],
    [1, true, true],
  ]) {
    const { east, flow } = setup()
    const cars = Array.from({ length: n }, (_, i) => ({
      X: 315 + i * 8,
      offset: lane,
      spd: 9,
      half: 2,
      stops: bus,
    }))
    flow.update(cars)
    assert.equal(flow.extend, hold)
    const step = (n) => {
      for (let i = 0; i < n; i++) east.update(0.05, [], 0, 0, null)
    }
    step(360) // Initial elapsed 18 s. Next cycle starts after 17 s.
    step(340)
    assert.equal(east.light, hold ? 0 : 1)
    step(240)
    assert(east.inProgress)
  }
})
test('Giliran utara dan selatan tidak tumpang tindih, sein mengikuti arah, dua antrean terlayani', () => {
  const { west, side } = setup()
  const cars = [false, true, false, true].map((right, i) => {
    const car = { right, half: 2.17, spd: 8 }
    arrive(car, i < 2 ? -7 : -16)
    return car
  })
  const order = []
  for (let i = 0; i < 12000; i++) {
    west.update(0.016, cars, 0, 0, null)
    assert(side.light === 2 || side.right.light === 2)
    for (const car of cars) {
      if (!car.branch) {
        car.X += 0.12
        continue
      }
      advanceBranch(car.right ? side.right : side, car, cars, 0.016, null, null)
      if (car.branch?.entered) {
        assert.equal(west.light, 2)
        assert(!west.inProgress)
        assert.equal(car.lamps.side, car.right ? 1 : -1)
      }
      if (!car.branch) order.push(car.offset)
    }
  }
  assert.deepEqual(order, [lane, lane, inner, inner])
  assert(!side.right.gate.inProgress)
})
test('Batara mengunci belok kanan sampai ekor lewat dan menunggu mobil yang sudah masuk', () => {
  const { west, side } = setup()
  const gate = side.right.gate
  for (const w of west.walkers) w.s = w.dir > 0 ? 10.3 : -8.1
  const rail = track([road(0, 7).slice(0, 2), road(600, 7).slice(0, 2)])
  const at = rail.project(...gate.at()).s
  const line = trainMotion(rail, [west], at - 30, [{ s: 500 }])
  gate.inProgress = true
  for (let i = 0; i < 600; i++) line.advance(0.016, 0, 500, 0)
  assert(line.front > at - 6 && line.front <= at - 4)
  gate.inProgress = false
  line.advance(0.016, 0, 500, 0)
  assert(gate.trainWaiting)
  for (let i = 0; i < 1250; i++) {
    line.advance(0.016, 0, 500, 0)
    if (line.front < at + 40) assert(gate.trainWaiting)
  }
  assert(!gate.trainWaiting)
})

test('Ban mobil tetap di aspal saat keluar dan saat melintasi rel', () => {
  const { side } = setup()
  for (const [path, frame] of [
    [exitPath(road, lane), teuku],
    [side.right.path, gatot],
  ]) {
    const [x, z, a, b] = frame(0)
    const [, , tx, tz] = road(x)
    for (let d = 0; d < (path.length ?? path.end); d += 0.02) {
      const [u, v, p, q] = path.at(d)
      for (const f of [-1.34, 1.34])
        for (const r of [-0.89, 0.89]) {
          const dx = u + f * p - r * q - x,
            dz = v + f * q + r * p - z
          const s = dz * a - dx * b,
            t = dx * a + dz * b
          const corner = frame === teuku && t < 10.5 && s > -7.94 && Math.hypot(t - 10.5, s + 7.94) >= 4.1
          assert(Math.abs(dz * tx - dx * tz) <= 6.9 || Math.abs(s) <= 3.9 || corner)
        }
    }
  }
})
test('Pengemudi tidak memotong antrean Teuku Umar, pemain atau kendaraan parkir', () => {
  const path = exitPath(road, lane),
    car = { half: 2.17, spd: 8 }
  const [x, z, a, b] = path.at(8)
  const body = { x, z, half: 1.9, width: 1, angle: Math.atan2(-a, -b) }
  const front = { half: 2.17, depart: { d: 10 } }
  assert(exitBlocked(path, car, [front], null, null))
  assert(exitBlocked(path, car, [], body, null))
  assert(exitBlocked(path, car, [], null, body))
  assert(!exitBlocked(path, car, [], null, null))
  arrive(car, -2)
  car.branch = null
  car.offset = lane
  car.depart = { d: 0 }
  for (let i = 0; i < 500; i++) advanceExit(path, car, [front], 0.016, null, null, 0.8)
  assert(car.lamps.brake && car.lamps.side === -1)
  assert(car.depart.d <= front.depart.d - 2 * car.half - 1.399)
  for (let i = 0; i < 500; i++) advanceExit(path, car, [], 0.016, null, null, 0.8)
  assert(car.offset !== lane && car.depart.d > 30 && !car.lamps.side)
})
test('Antrean yang menutup jalur tujuan mengalihkan giliran ke Gatot Subroto', () => {
  const { west, flow, side } = setup()
  const north = { half: 2.17, spd: 8 },
    south = { ...north, right: true }
  arrive(north, -7)
  arrive(south, -7)
  const cars = [north, south, { X: 225, offset: lane, half: 2, spd: 8, lamps: { speed: 0 } }]
  for (let i = 0; i < 1150; i++) {
    flow.update(cars)
    west.update(0.01, cars, 0, 0, null)
    advanceBranch(side, north, cars, 0.01, null, null)
    advanceBranch(side.right, south, cars, 0.01, null, null)
  }
  assert(south.branch.entered && !north.branch.entered)
})
