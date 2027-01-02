import test from 'node:test'
import assert from 'node:assert/strict'
import map from './assets/solo.json' with { type: 'json' }
import { corner, junction, arrive, advanceBranch, incoming, lane, mergeX, follow } from './src/junction.mjs'
import { makeCrossing } from './src/crossings.mjs'

function road(X, s = 0) {
  const slope = X >= 211.8 ? 41.6 / 140.9 : 32.8 / 112.9
  const a = 1 / Math.hypot(1, slope),
    b = slope * a
  return [X - b * s, 21.3 + (X - 211.8) * slope + a * s, a, b]
}
function setup() {
  const c = makeCrossing(212, road, 5, 10.3)
  const side = (c.branch = junction(road))
  const car = { half: 2.17, spd: 8 }
  arrive(car, -7)
  const traffic = [car]
  const step = (seconds, player, parked) => {
    for (let i = 0; i < seconds * 100; i++) {
      c.update(0.01, traffic, player?.x ?? 0, player?.z ?? 0, player?.half ?? null)
      if (side.light === 0) {
        assert.equal(c.light, 2)
        assert(!c.inProgress)
        assert(side.walkers.every((w) => !w.walking))
      }
      for (const v of traffic) if (v.branch) advanceBranch(side, v, traffic, 0.01, player, parked)
    }
  }
  return { c, side, car, step, traffic }
}
test('Geometri Diponegoro dari peta, belok mulus di sisi utara dan tetap jauh dari rel', () => {
  const {
    side: { path },
  } = setup()
  const p = map.roads.find(([n]) => n === 'Jl. Diponegoro')[2]
  assert.deepEqual(p.slice(-2), [
    [248.9, -121.9],
    [211.8, 21.3],
  ])
  assert.deepEqual(path.at(path.end), road(mergeX, lane))
  let prev = path.at(-40)
  for (let d = -39.95; d < path.end + 2; d += 0.05) {
    const pt = path.at(d)
    assert(Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) < 0.053)
    assert(pt[2] * prev[2] + pt[3] * prev[3] > 0.999)
    const [x, z, a, b] = road(211.8)
    assert((pt[1] - z) * a - (pt[0] - x) * b < -5.25)
    prev = pt
  }
})
test('Antre, rem, sein kiri, jeda semua merah dan kembali ke arus utama', () => {
  const { step, car, side, c } = setup()
  step(5)
  assert.equal(side.light, 2)
  assert(car.lamps.brake)
  assert.equal(car.lamps.side, -1)
  assert(Math.abs(car.branch.d + car.half + 0.45) < 0.01)
  step(6)
  assert(car.branch.entered)
  assert.equal(side.light, 0)
  step(6)
  assert.equal(car.offset, lane)
  assert(!car.branch)
  step(5)
  assert.equal(c.light, 0)
  assert(side.walkers.some((w) => w.walking))
})
test('BST masih melintas, antrean keluar dan mobil parkir tidak boleh dipotong', () => {
  for (const X of [208, 217, 226]) {
    const { step, traffic, car, c } = setup()
    const bus = { X, half: 4.18, offset: -4.84 }
    traffic.push(bus)
    step(28)
    assert(car.lamps.brake && !car.branch.entered)
    assert.equal(c.light, X === 208 ? 2 : 0) // Bus at 208 still spans the main zebra.
    bus.X = 251
    const [x, z] = road(224, lane)
    step(48, null, { x, z, half: 2.4, width: 1, angle: 1 })
    assert(!car.branch.entered)
    step(51)
    assert.equal(car.offset, lane)
  }
})
test('Pengguna jalan, kereta dan penyeberang menunda keberangkatan tanpa kehilangan giliran', () => {
  const { step, car, c } = setup()
  c.trainWaiting = true
  step(15)
  assert(!car.branch.entered)
  c.trainWaiting = false
  const [x, z] = incoming(-10, -1.85)
  step(17, { x, z, half: 0.3, width: 0.3, angle: 0 })
  assert(!car.branch.entered)
  step(55)
  assert(!car.branch)
})
test('Jika pemain masuk mendadak saat NPC berbelok, arus utama tetap merah sampai ekor lewat', () => {
  const { step, car, c, side } = setup()
  step(11)
  const [x, z] = side.path.at(car.branch.d + 3)
  step(17, { x, z, angle: 0, half: 1, width: 1 })
  assert(car.branch.entered && car.lamps.brake)
  assert.equal(c.light, 2)
  assert.equal(side.light, 2)
  step(9)
  assert(!car.branch)
  assert.equal(c.light, 0)
})
test('Lampu samping tidak mengambil waktu tanpa antrean, ruang keluar harus muat seluruh BST', () => {
  const { step, c, traffic } = setup()
  traffic.length = 0
  step(10)
  assert.equal(c.light, 0)
  const bus = { X: 186, half: 4.18, spd: 11 }
  assert(c.distance(bus, 34) < 12)
  assert.equal(c.distance(bus, 45), Infinity)
})

test('Antrean campuran dilepas bergiliran, kendaraan berikutnya menunggu ruang sendiri', () => {
  const { traffic, side, c, car } = setup()
  for (let i = 1; i < 8; i++) {
    const v = { half: i % 3 ? 0.95 : 2.17, spd: 7 + i / 2 }
    arrive(v, -7 - i * 8)
    traffic.push(v)
  }
  const order = [],
    expected = [...traffic]
  let greens = 0
  for (let k = 0; k < 18000; k++) {
    const before = c.light
    c.update(0.016, traffic, 0, 0, null)
    if (c.light === 0 && before === 2) greens++
    let front = Infinity
    for (const v of traffic) {
      if (!v.branch) {
        v.X += v.spd * 0.016
        continue
      }
      assert(front - v.branch.d - v.half >= 1.39)
      front = v.branch.d - v.half
      const entered = v.branch.entered
      advanceBranch(side, v, traffic, 0.016, null, null)
      if (!v.branch) order.push(v)
      else if (!entered && v.branch.entered) assert.equal(side.light, 0)
    }
    if (order.length === traffic.length) break
  }
  assert(greens >= 2)
  assert.equal(order[0], car)
  assert.deepEqual(order, expected)
})

test('Kuning: jangan mengerem mendadak bila jalan keluar bebas, antre bila terhalang', () => {
  const { c, traffic, step } = setup()
  traffic.length = 0
  step(27)
  assert.equal(c.light, 1)
  const car = { X: 192, spd: 10, half: 2.17, lamps: { speed: 9.5 } }
  assert.equal(c.distance(car), Infinity)
  assert(c.distance(car, 15) < 7)
  car.lamps.speed = 2
  assert(c.distance(car) < 7)
  step(3)
  car.lamps.speed = 9.5
  assert(c.distance(car) < 7)
})
test('Aspal basah memperpanjang jarak pengereman dan memperlambat akselerasi', () => {
  for (const [speed, room] of [
    [0, 100],
    [10, 8],
  ]) {
    const dry = follow(speed, 10, room, 0.016, 2, 0)
    const wet = follow(speed, 10, room, 0.016, 2, 1)
    assert(wet > 0 && wet < dry)
  }
})

test('Keempat ban mobil tetap di aspal sepanjang sudut melengkung Diponegoro', () => {
  const {
    side: { path },
  } = setup()
  const [x, z, a, b] = incoming(0)
  for (let d = -3; d < path.end + 3; d += 0.02) {
    const [u, v, tx, tz] = path.at(d)
    for (const axle of [-1.34, 1.34])
      for (const wheel of [-0.98, 0.98]) {
        const dx = u - x + axle * tx - wheel * tz,
          dz = v - z + axle * tz + wheel * tx
        const along = dx * a + dz * b,
          across = dz * a - dx * b
        const [p, q, c, e] = road(211.8)
        const laneOffset = (z + dz - q) * c - (x + dx - p) * e
        const apron =
          along >= corner.d &&
          across >= corner.s &&
          Math.hypot(along - corner.d, across - corner.s) > corner.radius
        assert(Math.abs(across) <= 4 || Math.abs(laneOffset) <= 7 || apron, 'Ban melewati trotoar di ' + d)
      }
  }
})
