import { exchangePose } from './src/exchange.mjs'
import { busLane, stopCenter } from './src/bus-sim.mjs'
import { transferGuide, landing, busLanding, doorClear, shelterPoint } from './src/transfer.mjs'
import { neighbourhoodIndex, museumCourtyard, shelterParking } from './src/space.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { track, stationsOn, trainMotion, coachPitch } from './src/transit-sim.mjs'
import { stride, walkSpeed, runSpeed, exitPoint, clearance, doorOffset, platformAt } from './src/foot.mjs'
import { layers } from './src/sfx.mjs'

const rail = track(JSON.parse(readFileSync('assets/solo.json')).rails[0])
const stops = stationsOn(rail)
test('walking is camera-relative, and diagonal movement cannot exceed the sprint speed', () => {
  for (const yaw of [-Math.PI, 0.32, 1.84]) {
    for (const [run, speed] of [
      [true, runSpeed],
      [false, walkSpeed],
    ]) {
      for (const [w, d] of [
        [1, 0],
        [0, 1],
        [-1, -1],
        [1, 1],
      ]) {
        assert.ok(Math.abs(Math.hypot(...stride(w, d, yaw, run)) - speed) < 1e-6)
      }
    }
  }
  assert.ok(stride(1, 0, -Math.PI / 2, false)[0] > 0)
  assert.ok(runSpeed > walkSpeed)
})
test('exit uses the opposite side if blocked, refuses trapped exits and stays within reach', () => {
  for (const angle of [0, 1.57, 2.5]) {
    const v = { x: 45, z: 9, angle, half: 4.3, width: 1.31 }
    const a = exitPoint(v, () => true)
    const b = exitPoint(v, (x, z) => x !== a[0] || z !== a[1])
    assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 4)
    assert.ok(clearance(v, ...b) > 0.29 && clearance(v, ...b) < 1.59)
    assert.equal(
      exitPoint(v, () => false),
      null,
    )
  }
})
test('both staircases connect street to deck and all six door positions are accessible from the platform only', () => {
  for (const station of stops) {
    const p = platformAt(rail, station)
    for (const sign of [-1, 1]) {
      let h = 0
      for (let i = 29; i >= 25; i -= 0.05) {
        const { height } = p.sample(...p.at(25.5 + sign * i))
        assert.ok(height >= h && height - h < 0.2)
        h = height
      }
      assert.equal(h, 1.12)
    }
    for (let car = 0; car < 3; car++) {
      const mid = (car + 0.5) * coachPitch
      assert.ok(!p.sample(...p.at(mid)).nearDoor)
      for (const side of [-1, 1]) {
        const d = mid + side * doorOffset
        const s = p.sample(...p.at(d))
        assert.ok(s.deck && s.nearDoor && !s.furniture)
        assert.equal(s.door, d)
        assert.ok(!p.sample(...p.at(d, -2.5)).nearDoor)
      }
    }
  }
})
test('waiting, boarding and leaving follow actual stops without restarting the train or exchange', () => {
  const t = trainMotion(rail, [], 0, stops)
  const advance = (n) => {
    for (let i = 0; i < n; i++) t.advance(0.01, 0, 300, 0.29, 0, stops[3])
  }
  assert.ok(!t.waitAt(stops.at(-1)))
  assert.ok(t.waitAt(stops[3]))
  assert.ok(!t.boardAt(stops[3]))
  for (let i = 0; i < 1200 && !t.current; i++) advance(1)
  assert.ok(!t.boardAt(stops[3]))
  advance(1250)
  const when = t.dwell
  assert.equal(t.door, 1)
  assert.ok(!t.boardAt(stops[4]))
  assert.ok(t.boardAt(stops[3]))
  assert.equal(t.dwell, when)
  assert.equal(t.front, stops[3].s)
  assert.ok(!t.waitAt(stops[0]))
  advance(450)
  assert.ok(!t.leave())
  advance(1600)
  assert.equal(t.current, stops[4])
  assert.ok(t.leave())
})
test('all vehicles use packaged recordings and only the fire truck uses the siren', () => {
  const sounds = readdirSync('assets/sfx')
  for (const id of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'rail', 'bus']) {
    for (const v of [0, 0.03, 0.25, 0.55, 0.8, 1]) {
      const mix = layers(id, v * 10, v, true, true)
      if (v > 0) assert.ok(mix.length)
      assert.equal(
        mix.some(([name]) => name === 'siren'),
        id === 6,
      )
      for (const [name, vol, rate] of mix) {
        assert.ok(sounds.includes(name + '.mp3'))
        assert.ok(vol > 0 && vol < 1 && rate > 0 && rate < 2)
      }
    }
  }
  assert.equal(layers(6, 0, 0, false, false).length, 1)
  for (const id of [3, 4, 9, 'foot']) assert.deepEqual(layers(id, 0, 0, false, false), [])
})

test('street furniture blocks feet across cell boundaries but low props clear the camera', () => {
  const grid = neighbourhoodIndex()
  grid.circle(-16.2, 31.9, 0.23, 1.15)
  assert(grid.blocked(-15.89, 32.06, 0.29))
  assert(!grid.blocked(-15.89, 32.06, 0.29, 1.4))
  assert(!grid.blocked(-15.12, 32, 0.29))
})

test('Radya Pustaka blocks the plinth and fence while preserving both entrances', () => {
  const yard = neighbourhoodIndex()
  const at = (x, s, d = 0) => [0.8 * d - 0.6 * s, 0.6 * d + 0.8 * s, 0.8, 0.6]
  museumCourtyard(yard, at)
  const hit = (d, s, h = 0) => yard.blocked(...at(-595, s, d).slice(0, 2), h ? 0.105 : 0.29, h)
  for (const sign of [1, -1]) {
    for (let s = 13; s <= 22; s += 0.12) assert.equal(hit(sign * 5, s), false)
    assert.ok(hit(sign * 30.9, 15.49))
    assert.ok(hit(sign * 1.53, 21.63))
    assert.ok(!hit(sign * 1.53, 21.63, 1.6))
    assert.ok(!hit(sign * 1.96, 20.1))
  }
  assert.ok(hit(0, 16.07))
  assert.ok(!hit(0, 16.07, 1.6))
  assert.ok(hit(0, 15.42, 1.6))
  assert.ok(!hit(0, 15.42, 2.4))
})

test('walking directions skip unavailable ranks, blocked berths and final stops', () => {
  const platforms = stops.map((s) => platformAt(rail, s))
  const ranks = [
    { X: 1, offset: 1.3, point: { name: 'A' }, returnIn: 5 },
    { X: 5, offset: 1.3, point: { name: 'B' } },
  ]
  const guide = transferGuide({
    platforms,
    ranks,
    mainAt: (x, z) => [x, z],
    stops: [
      { name: 'A', X: 5 },
      { name: 'B', X: 2 },
      { name: 'End', X: 0 },
    ],
    waitingPoints: (s) => [
      [s.X, 0],
      [s.X - 4.1, 0],
    ],
    berthFree: (s) => s.name !== 'B',
  })
  assert.equal(guide('bus', 0, 0, 0, {}).name, 'Halte A')
  assert.equal(guide('cab', 0, 0, -Math.PI / 2, {}).angle, 0)
  assert.equal(guide('cab', 0, 0, 0, {}).name, 'Becak B')
  ranks[1].returnIn = 3
  assert.equal(guide('cab', 0, 0, 0, {}), null)
  for (const p of platforms.slice(0, -1)) {
    for (const back of [-4, 55, -2, 53, 2.52]) {
      const [x, z] = p.at(back)
      const here = p.sample(x, z)
      const dest = guide('rail', x, z, 0, here)
      assert.deepEqual(dest.at, here.steps || here.deck ? p.at(here.door) : here.target)
      if (here.deck || here.steps) assert.deepEqual(guide('bus', x, z, 0, here).at, here.exit)
    }
  }
})

test('BST finds a clear space along the kerb or waits with no valid landing', () => {
  const stop = [23, 81, 0.8, 0.6]
  const [x, z] = landing(stop, (x, z) => Math.hypot(x - 23, z - 81) > 2.2)
  assert(Math.hypot(x - 23, z - 81) < 2.76)
  assert((z - 81) * 0.8 - (x - 23) * 0.6 < 0)
  assert.equal(
    landing(stop, () => false),
    null,
  )
})

test('BST tries the other door when the preferred kerb is completely blocked', () => {
  const points = [
    [0, 0, 1, 0],
    [-4.1, 0, 1, 0],
  ]
  for (const i of [0, 1]) {
    const other = points[1 - i][0]
    assert.equal(busLanding(points, i, () => true)[0], points[i][0])
    assert.equal(busLanding(points, i, (x) => x === other)[0], other)
    assert.equal(
      busLanding(points, i, () => false),
      null,
    )
  }
})

test('a parked vehicle across the door blocks access even with open space behind it', () => {
  const points = [
    [0, 0, 1, 0],
    [-4.1, 0, 1, 0],
  ]
  for (const i of [0, 1]) {
    const car = { x: points[i][0], z: 0.25, angle: -Math.PI / 2, half: 2.63, width: 1.02 }
    const free = (x, z) => clearance(car, x, z) >= 0.29
    assert(free(car.x, -1.4))
    assert.equal(doorClear(points[i], car), false)
    assert.equal(busLanding(points, i, free, car)[0], points[1 - i][0])
    assert.equal(shelterPoint(points, free, car)[0], points[1 - i][0])
  }
})

test('a scooter between the step and kerb blocks the passage on a diagonal road', () => {
  const point = [8, 6, 0.8, 0.6]
  const scooter = {
    x: 8 - 0.6 * 0.8,
    z: 6 + 0.8 * 0.8,
    angle: Math.atan2(-0.8, -0.6),
    half: 1.35,
    width: 0.38,
  }
  assert(clearance(scooter, 8, 6) > 0.29)
  assert.equal(doorClear(point, scooter), false)
  assert.equal(doorClear(point, { ...scooter, x: 8 + 0.6, z: 6 - 0.8 }), true)
})

test('a tanker across both doors holds passengers but a menu reset finds clear pavement', () => {
  const points = [
    [0, 0, 1, 0],
    [-4.1, 0, 1, 0],
  ]
  const tanker = { x: -2.05, z: -0.1, angle: -Math.PI / 2, half: 4.3, width: 1.26 }
  for (const i of [0, 1])
    assert.equal(
      busLanding(points, i, () => true, tanker),
      null,
    )
  const [x, z] = shelterPoint(points, () => true, tanker)
  assert(clearance(tanker, x, z) >= 0.29)
  assert.equal(
    shelterPoint(points, () => false, tanker),
    null,
  )
})

test('parking at either angle clips the whole crossing, including a grazing corner between samples', () => {
  const point = [0, 0, 1, 0]
  for (const sign of [-1, 1]) {
    // Only the corner of the expanded footprint reaches the crossing, at z=0.125.
    const width = 0.38,
      half = 1.35,
      radius = 0.29
    const vehicle = {
      width,
      half,
      angle: (sign * Math.PI) / 4,
      x: sign * ((width + half + 2 * radius) / Math.sqrt(2) - 0.01),
      z: 0.125 + (half - width) / Math.sqrt(2),
    }
    assert.equal(doorClear(point, vehicle), false)
    assert.equal(doorClear(point, { ...vehicle, x: vehicle.x + sign * 0.02 }), true)
  }
})

test('shelter guard keeps angled corners, mirrors and rear overhang outside the waiting area', () => {
  for (const turn of [0, 0.38, -0.49, Math.PI / 2]) {
    const a = Math.cos(turn), b = Math.sin(turn)
    const street = (d, n) => [d * a - b * n, d * b + a * n, a, b]
    const furniture = neighbourhoodIndex()
    furniture.circle(...street(7,-8).slice(0,2), 0.1)
    const blocked = shelterParking([[0,-8.95]], street, furniture)
    for (const direction of [0, Math.PI]) {
      const car = (d, n, deg) => blocked(...street(d,n).slice(0,2), -Math.PI/2 - turn + direction + deg*Math.PI/180, 2.63, 1.19)
      assert(!car(0,-6,0))
      assert(car(0,-6,18))
      assert(car(0,-6,-18))
      assert(car(0,-8.95,34))
      assert(!car(0,-4.84,34))
      assert(car(-6.5,-10.54,0))
      assert(car(8,-6.7,0))
      assert(!car(8,-6.5,0))
      assert(!car(5.9,-5.6,-45))
      assert(car(5.6,-5.6,45))
    }
  }
})

test('BST parking leaves both animated paths clear, including the last step beyond the canopy', () => {
  const stop = { X: 0 }
  for (const turn of [0, 0.3, -0.3]) {
    const a = Math.cos(turn), b = Math.sin(turn)
    const street = (X, S) => [X - S * b, X * b / a + S * a, a, b]
    const blocked = shelterParking([[0, -8.95]], street, neighbourhoodIndex(), [stop])
    const [x, z] = street(stopCenter(stop), busLane)
    const yaw = Math.atan2(-a, -b)
    // The widest truck, including mirrors, can still pass parallel to the kerb.
    assert(!blocked(x, z, yaw, 4.1, 1.48))
    for (let tick = 0; tick <= 160; tick++) {
      for (const actor of [0, 1]) {
        const pose = exchangePose('bus', 1, actor, true, tick / 20, false)
        if (pose.x > -1.55) continue
        const u = x - a * pose.z - b * pose.x
        const v = z - b * pose.z + a * pose.x
        for (const angle of [-34, -18, 18, 34])
          assert(blocked(u, v, yaw + (angle * Math.PI) / 180, 0.02, 0.02))
      }
    }
  }
})

test('Balapan bearings lead to a visit without adding a departure or changing other modes', async () => {
  const { balapanPoint } = await import('./src/map.mjs')
  const guide = transferGuide({
    platforms: stops.map((s) => platformAt(rail, s)),
    stops: [],
    ranks: [],
  })
  for (const [z, goal] of [[21, 9], [7, -3], [-7, -15], [-17, -25.6]]) {
    const [x, y] = balapanPoint(1.8, z)
    const dest = guide('rail', x, y, 0, {})
    assert.deepEqual(dest.at, balapanPoint(0, goal))
    assert(!dest.reached)
    assert.equal(guide('bus', x, y, 0, {}), null)
  }
  for (const x of [-154, 1, 95])
    assert(guide('rail', ...balapanPoint(x, -25.6), 0, {}).reached)
  assert.match(guide('rail', ...balapanPoint(0, 60), 0, {}).name, /^Tangga /)
})
