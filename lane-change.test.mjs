import test from 'node:test'
import assert from 'node:assert/strict'
import { lampState, updateLamps } from './src/npc-lamps.mjs'
import { advanceChange, planChange, changeRoom, sharesLane, roadBody } from './src/lane-change.mjs'

const driver = (bike = false, X = -438) => ({
  X,
  half: bike ? 0.95 : 2.17,
  spd: 9,
  offset: bike ? -5.35 : -2.05,
  lampKind: bike ? 'bike' : 'car',
  lamps: lampState(),
})
const parked = { X: -394, side: -2.05, half: 2.63, width: 1.02 }
function plan(car, others = [], obstacle = parked, wet = 0) {
  planChange(car, [car, ...others], obstacle, null, false, false, wet, 0.02)
  return car.change
}
for (const bike of [false, true])
  test(
    (bike ? 'Motor ke kanan' : 'Mobil ke kiri') + ' memberi sein, menjaga kedua lajur dan meluruskan kemudi',
    () => {
      const car = driver(bike),
        start = car.offset,
        target = bike ? -2.05 : -5.35
      const obstacle = { ...parked, side: start }
      let signal = 0,
        moving = 0,
        last = start
      const following = driver(!bike, -480)
      for (let i = 0; i < 240; i++) {
        const c = plan(car, [], obstacle)
        assert(c)
        if (c.moving) {
          moving++
          assert(sharesLane(car, following))
          assert(sharesLane(driver(bike), car))
          const hold = { ...c }
          advanceChange(car, 0)
          assert.deepEqual(c, hold)
        } else {
          signal++
          assert(!sharesLane(following, car))
          assert.equal(c.offset, start)
        }
        car.X += 0.18
        const side = advanceChange(car, 0.18)
        updateLamps(car.lamps, 0.02, 9, Infinity, false, side)
        if (!car.change) break
        assert.equal(car.lamps.side, bike ? 1 : -1)
        assert(Math.abs(c.offset - last) < 0.045)
        assert((c.offset - last) * side >= 0 && c.slope * side >= 0)
        last = c.offset
      }
      assert(signal >= 60 && moving > 110)
      assert.equal(car.lamps.side, 0)
      assert.equal(car.offset, target)
      assert.equal(car.change, null)
      assert(car.X + car.half < parked.X - parked.half)
    },
  )
test('Celah menutup, sirene menyala atau penghalang pergi sebelum setir dibelokkan', () => {
  for (const reason of ['rear', 'front', 'emergency', 'gone']) {
    const car = driver()
    assert(plan(car))
    const traffic = reason === 'rear' ? [driver(true, -449)] : reason === 'front' ? [driver(true, -410)] : []
    planChange(car, traffic, null, parked, reason !== 'gone', reason === 'emergency', 0, 0.02)
    assert.equal(car.change, null)
    assert.equal(car.offset, -2.05)
  }
})
test('Jarak pengereman belakang bertambah saat hujan dan BST mendapat ruang tambahan', () => {
  const rear = { ...driver(true, -470), spd: 11 }
  assert(plan(driver(), [rear]))
  assert(!plan(driver(), [rear], parked, 1))
  assert(!plan(driver(), [{ ...rear, offset: -4.84, half: 4.18, stops: [] }]))
  assert(!plan(driver(), [driver(false, -414)]))
  assert(!plan(driver(), [{ ...driver(true, -469), change: { moving: true, to: -2.05 } }]))
  assert(plan(driver(), [{ ...rear, X: -438, returnIn: Infinity }]))
})
test('Halte, simpang, lajur balik, kendaraan layanan dan penghindaran sirene tidak memulai manuver', () => {
  for (const X of [-901, -614, -546, -340, -304, 132, 212, 288, 353, 885])
    assert(!plan(driver(false, X), [], { ...parked, X: X + 44 }))
  for (const extra of [
    { lampKind: 'bst' },
    { lampKind: 'bus' },
    { lampKind: null },
    { feeder: true },
    { spd: -10 },
    { lamps: { shift: 0.3 } },
  ])
    assert(!plan({ ...driver(), ...extra }))
  assert(!plan(driver(false, -414)))
})
test('Proyeksi parkir menyudut di ruas diagonal melindungi lajur tujuan', () => {
  const mainAt = (x) => [x, 0.75 * x, 0.8, 0.6]
  const body = {
    x: -394 + 0.6 * 2.05,
    z: -394 * 0.75 - 0.8 * 2.05,
    angle: Math.atan2(-0.8, -0.6),
    half: 3,
    width: 1,
  }
  const p = roadBody(mainAt, body)
  assert(Math.abs(p.X + 394) < 1e-6 && Math.abs(p.side + 2.05) < 1e-6)
  assert(plan(driver(), [], p))
  body.angle += Math.PI / 4
  assert(!plan(driver(), [], roadBody(mainAt, body)))
  assert.equal(roadBody(mainAt, null), null)
})
test('Pejalan kaki tidak memicu pindah lajur dan tetap dilindungi ketika menyeberang', () => {
  const car = driver(),
    walker = { ...parked, side: -5.35, half: 0.29, width: 0.29, X: -429 }
  planChange(car, [], null, { ...walker, side: -2.05, X: -394 }, false, false, 0, 0.02)
  assert(!car.change)
  planChange(car, [], parked, walker, false, false, 0, 0.02)
  assert(!car.change)
  assert(changeRoom(car, walker) > 5 && changeRoom(car, walker) < 6)
  assert.equal(changeRoom(car, { ...walker, side: 1.55 }), Infinity)
})
