import test from 'node:test'
import { readFileSync } from 'node:fs'
import { arrivalSlot, danarHadi, innerOccupied, jawaGambir, passingZone } from './src/passing-zones.mjs'
import { busStops } from './src/bus-sim.mjs'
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
    (bike ? 'Motor ke kanan' : 'Mobil ke kiri') +
      ' memberi sein, menjaga kedua lajur dan meluruskan kemudi',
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
    const traffic =
      reason === 'rear' ? [driver(true, -449)] : reason === 'front' ? [driver(true, -410)] : []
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

// Exercise both legs with the production signal clock and distance integrator.
function drive(car, obstacle, dt, others = [], wet = 0) {
  planChange(car, [car, ...others], obstacle, null, false, false, wet, dt)
  const step = car.spd * dt
  car.X += step
  const side = car.change ? advanceChange(car, step) : 0
  updateLamps(car.lamps, dt, car.spd, Infinity, false, side)
}

for (const [name, zone] of [
  ['Danar Hadi', danarHadi],
  ['Jawa 4–Gambir Anom', jawaGambir],
])
  for (const bike of [false, true])
    test(
      name +
        ' • ' +
        (bike ? 'Motor' : 'Mobil') +
        ' menyelesaikan dua manuver terpisah di beberapa laju bingkai',
      () => {
        for (const dt of [0.01, 0.016, 0.033, 0.08])
          for (const speed of [6, 9, 11]) {
            const car = driver(bike, zone.arrival - 44)
            car.spd = speed
            const origin = car.offset
            const obstacle = { ...parked, X: zone.arrival, side: origin }
            let warnings = 0,
              returning = false,
              lat = origin,
              started = false
            for (let i = 0; i < 22 / dt; i++) {
              const before = car.X
              drive(car, obstacle, dt, [], bike ? 1 : 0)
              const s = car.change?.offset ?? car.offset
              assert(Math.abs(s - lat) <= 0.25 * speed * dt + 1e-6)
              lat = s
              if (car.pass) {
                started = true
                assert.equal(car.pass.lane, origin)
                if (!car.change) assert.equal(car.lamps.side, 0)
                else {
                  assert(before - car.half >= obstacle.X + obstacle.half + 12)
                  assert.equal(car.lamps.side, bike ? -1 : 1)
                  if (!car.change.moving) warnings += dt
                  else {
                    returning = true
                    assert(warnings >= 1.2 - 1e-8)
                    assert(sharesLane(car, driver(bike)))
                    assert(sharesLane(driver(!bike), car))
                  }
                }
              } else if (started) {
                assert(returning && !car.change)
                assert.equal(car.lamps.side, 0)
                assert.equal(car.offset, origin)
                assert(car.X + car.half <= zone.finish)
                break
              }
            }
            assert(returning && !car.pass)
          }
      },
    )

function passed(bike = false, X = -377) {
  const car = driver(bike, X)
  car.pass = { lane: car.offset, front: -394 + 2.63, start: -410 }
  car.offset = bike ? -2.05 : -5.35
  car.lamps.speed = 9
  return car
}
test('Celah hilang selama sein kembali membatalkan rencana tanpa gerak samping atau kedipan berulang', () => {
  for (const reason of ['rear', 'queue', 'current', 'siren', 'walk', 'accelerate']) {
    const car = passed()
    for (let i = 0; i < 30; i++) drive(car, parked, 0.02)
    assert.equal(car.lamps.side, 1)
    const others =
      reason === 'rear'
        ? [driver(false, car.X - 15)]
        : reason === 'queue'
          ? [driver(false, car.X + 22)]
          : reason === 'current'
            ? [driver(true, car.X + 25)]
            : []
    const player =
      reason === 'walk'
        ? { ...parked, X: car.X + 11, width: 0.29, half: 0.29 }
        : reason === 'accelerate'
          ? { ...parked, speed: 14 }
          : null
    planChange(car, others, parked, player, false, reason === 'siren', 0, 0.02)
    assert(!car.pass && !car.change, reason)
    for (let i = 0; i < 200; i++) drive(car, parked, 0.02)
    assert.equal(car.offset, -5.35)
    assert.equal(car.lamps.side, 0)
  }
})
test('Tunggu BST dan periksa ruang basah sebelum kembali, tanpa mengunci lajur terlalu dini', () => {
  const car = passed(true)
  const bus = { ...driver(true, -403), offset: -4.84, half: 4.18, stops: [] }
  const obstacle = { ...parked, side: -5.35 }
  assert(!plan(car, [bus], obstacle))
  assert(car.pass && !sharesLane(car, bus))
  const lead = driver(true, -342)
  assert(!plan(car, [lead], obstacle, 1))
  assert(plan(car, [lead], obstacle, 0))
})
test('Sisa ruas mencakup waktu sein, panjang lintasan dan bemper depan sebelum zebra cross', () => {
  const car = passed(false, -369)
  assert(!plan(car) && !car.pass)
  assert.equal(car.offset, -5.35)
  const late = passed()
  assert(plan(late))
  late.X = -368
  assert(!plan(late) && !late.pass)
})
test('Batas depan tetap diingat saat penghalang berpindah, lalu dilepas bila kendaraan diposisikan ulang', () => {
  const car = passed(false, -383)
  assert(!plan(car, [], null) && car.pass)
  car.X = -377
  assert(plan(car, [], null))
  car.X = -465
  assert(!plan(car, [], null) && !car.pass)
})
test('Manuver kembali yang sudah berjalan mempertahankan posisinya saat direm', () => {
  const car = passed()
  for (let i = 0; i < 89; i++) drive(car, parked, 0.02)
  assert(car.change.moving)
  const frozen = { ...car.change }
  const body = { ...parked, X: car.X + 3 }
  for (let i = 0; i < 80; i++) {
    planChange(car, [], body, null, false, false, 1, 0.016)
    assert.equal(changeRoom(car, body), 0)
    assert.equal(advanceChange(car, 0), 1)
  }
  assert.deepEqual(car.change, frozen)
  for (let i = 0; i < 110; i++) drive(car, parked, 0.02)
  assert.equal(car.offset, -2.05)
  assert(!car.pass && !car.change)
})

test('Dua ruas terpisah dan area simpang, zebra cross serta halte tetap di luar batas', () => {
  for (const X of [-985, -665, -540, -296, -16, 212, 353, 482, 960]) {
    for (let dx = -30; dx <= 22; dx++) assert.equal(passingZone(X + dx), null)
  }
  for (const X of [...busStops.map((s) => s.X), -882, 298]) {
    for (let dx = -25; dx <= 25; dx++) assert.equal(passingZone(X + dx), null)
  }
  for (const X of [-233.4, -120.6, -97.5, -62.5]) assert(!passingZone(X))
  for (const zone of [danarHadi, jawaGambir]) {
    assert.equal(passingZone(zone.arrival), zone)
    assert(!passingZone(zone.start - 0.01) && !passingZone(zone.finish + 0.01))
    assert(!plan(driver(false, zone.start - 0.01), [], { ...parked, X: zone.start + 42 }))
    assert(!plan(driver(false, zone.finish - 46), [], { ...parked, X: zone.finish - 7 }))
  }
})

test('Peta Solo • Jalan 14 m, rel di selatan dan tidak ada akses potong pada ruas tambahan', () => {
  const { roads, rails } = JSON.parse(readFileSync(new URL('./assets/solo.json', import.meta.url)))
  const { start, finish } = jawaGambir
  const segments = (p) => p.slice(1).map(([u, v], i) => [...p[i], u, v])
  const road = roads
    .filter(([name, width]) => name === 'Jl. Slamet Riyadi' && width === 14)
    .flatMap(([, , p]) => segments(p))
  const at = (lines, X) => {
    const [x, z, u, v] = lines.find(([x, , u]) => x <= X && X < u)
    return z + ((v - z) * (X - x)) / (u - x)
  }
  const rail = segments(rails[0])
  for (let X = start; X <= finish; X += 0.5) {
    const z = at(road, X)
    assert(at(rail, X) - z > 6)
    assert(Math.abs(at(road, X + 0.5) - z) < 0.18)
  }
  // Check both clipped endpoints of every intersecting segment, including
  // side roads whose endpoints are both outside the test area.
  for (const [name, , points] of roads) {
    if (name === 'Jl. Slamet Riyadi') continue
    for (const [x, z, u, v] of segments(points)) {
      const left = Math.max(start, Math.min(x, u)),
        right = Math.min(finish, Math.max(x, u))
      if (left > right) continue
      const samples = [left, right, ...road.map(([X]) => X).filter((X) => X > left && X < right)]
      const distances =
        x === u
          ? [z - at(road, x), v - at(road, x)]
          : samples.map((X) => z + ((v - z) * (X - x)) / (u - x) - at(road, X))
      assert(Math.min(...distances) > 7 || Math.max(...distances) < -7, name)
    }
  }
})
test('Jawa 4 • Hambatan terlihat di luar batas, tetapi niat kembali tidak berpindah antar ruas', () => {
  const c = passed(false, -166)
  const tail = roadBody((x) => [x, 0, 1, 0], {
    x: -127,
    z: -2.05,
    angle: -Math.PI / 2,
    half: 3,
    width: 1,
  })
  assert(tail && !passingZone(tail.X))
  assert(!plan(c, [], null) && !c.pass)
  const car = driver(false, -223)
  assert(plan(car, [], { ...parked, X: jawaGambir.arrival }))
  assert(!plan(car, [driver(true, -230)], { ...parked, X: jawaGambir.arrival }))
})
test('Jawa 4 • BST dari belakang dan kendaraan di depan tetap mendapat ruang', () => {
  const obstacle = { ...parked, X: jawaGambir.arrival }
  for (const other of [
    { ...driver(true, -245), offset: -4.84, stops: [], half: 4.18 },
    driver(true, -206),
    driver(false, -201),
  ]) {
    const car = driver(false, -223)
    assert(!plan(car, [other], obstacle))
    assert.equal(car.offset, -2.05)
  }
})
test('Jawa 4 • Pengemudi tetap di lajur baru bila ruang kembali terlalu pendek', () => {
  const car = driver(false, -201)
  for (let i = 0; i < 500; i++) {
    drive(car, { ...parked, X: -157 }, 0.02)
    assert.notEqual(car.lamps.side, 1)
  }
  assert.equal(car.offset, -5.35)
  assert(!car.change && !car.pass)
})

test('Jawa 4 • Motor berhenti tanpa pergeseran samping sekecil apa pun di depan pejalan kaki', () => {
  const bike = driver(true, -203.99593600000006)
  const walker = { X: bike.X + 2.34, side: -2.05, half: 0.29, width: 0.29 }
  assert.equal(changeRoom(bike, walker), 0)
  assert(changeRoom(bike, { ...walker, X: walker.X + 0.001 }) > 0)
})

test('Jawa 4 • Pintasan menghindari kendaraan yang diam atau sedang pindah lajur', () => {
  const X = jawaGambir.arrival
  const bike = driver(true, X)
  assert.equal(arrivalSlot(jawaGambir, [bike], 2.63), X)
  bike.change = { to: -2.05, moving: true }
  assert.equal(arrivalSlot(jawaGambir, [bike], 2.63), X - 8)
  const jam = Array.from({ length: 7 }, (_, i) => driver(false, X + (i - 3) * 8))
  assert.equal(arrivalSlot(jawaGambir, jam, 2.63), null)
  jam[3].returnIn = Infinity
  assert.equal(arrivalSlot(jawaGambir, jam, 2.63), X)
})

for (const zone of [danarHadi, jawaGambir]) {
  test('Pintasan dan posisi awal pekerjaan menghindari lajur tujuan NPC di X ' + zone.arrival, () => {
    const X = zone.arrival
    const bike = driver(true, X)
    for (const moving of [false, true]) {
      bike.change = { to: -2.05, moving }
      assert(innerOccupied([bike], X, 2.4, 2.3))
      assert(innerOccupied([bike], X, 5))
      assert.equal(arrivalSlot(zone, [bike], 4.3), X - 8)
      assert(!innerOccupied([bike], X + 9, 5))
    }
    const returning = driver(false, X)
    returning.change = { to: -5.35, moving: true }
    assert(innerOccupied([returning], X, 2.4))
    const jam = Array.from({ length: 7 }, (_, i) => driver(false, X + (i - 3) * 8))
    assert.equal(arrivalSlot(zone, jam, 1.35), null)
  })
}
