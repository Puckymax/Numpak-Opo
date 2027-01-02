import assert from 'node:assert/strict'
import test from 'node:test'
import { demandAt, flowLabel, trafficDemand } from './src/density.mjs'
import { solarClock } from './src/solar.mjs'

function setup(minute) {
  const world = { mainAt: (x, d) => [x, d], lights: { crossings: [{ X: 204 }, { X: 345 }] } }
  const traffic = Array.from({ length: 42 }, (_, i) => {
    const feeder = i >= 30,
      dir = !feeder && i % 5 === 1 ? -1 : 1
    const bike = feeder ? i % 3 !== 0 : i % 3 === 2
    return {
      feeder,
      right: i >= 38,
      lampKind: bike ? 'bike' : 'car',
      half: bike ? 0.95 : 2.17,
      branch: feeder ? { d: -22 } : null,
      spd: dir * 8,
      X: -1080 + i * 71,
      offset: dir < 0 ? 1.55 : bike ? -5.35 : -2.05,
      lamps: { speed: 8 },
      g: { visible: false },
    }
  })
  const services = [{ lampKind: 'bst' }, { lampKind: 'bus' }, { rank: true }, { parts: {} }]
  traffic.push(...services)
  const flow = trafficDemand(traffic, world, minute)
  const active = () => traffic.slice(0, 42).filter((c) => !c.returnIn)
  return { flow, traffic, active, services, world }
}
test('Two WIB peaks, midday shoulder and continuous midnight rollover', () => {
  for (const [m, v] of [
    [0, 0],
    [240, 0],
    [390, 1],
    [480, 1],
    [540, 1],
    [720, 0.5],
    [960, 1],
    [1080, 1],
    [1260, 0.24],
    [1439, 0],
  ])
    assert.equal(demandAt(m), v)
  for (let m = 0; m < 1440; m++) {
    const v = demandAt(m)
    assert(v >= 0 && v <= 1)
    assert(Math.abs(demandAt((m + 1) % 1440) - v) < 0.01)
  }
  assert.equal(flowLabel(demandAt(480)), 'Jam sibuk')
  assert.equal(flowLabel(demandAt(1320)), 'Sepi')
})
test('Demand affects only the main lanes and turning fleets, including after reload', () => {
  for (const [minute, count] of [
    [150, 11],
    [480, 42],
    [720, 27],
    [1030, 42],
  ]) {
    const { active, services } = setup(minute)
    const cars = active()
    assert.equal(cars.length, count)
    assert.deepEqual(
      new Set(cars.filter((c) => !c.feeder).map((c) => c.offset)),
      new Set([-5.35, -2.05, 1.55]),
    )
    assert.deepEqual(new Set(cars.filter((c) => c.feeder).map((c) => c.right)), new Set([true, false]))
    assert.deepEqual(services, [{ lampKind: 'bst' }, { lampKind: 'bus' }, { rank: true }, { parts: {} }])
  }
})
test('A jump to night preserves visible vehicles, queues, crossings and ongoing turns until safe', () => {
  const { flow, traffic } = setup(480)
  const cars = traffic.filter((c) => !c.feeder && c.demand > 0)
  const [visible, stopped, zebra, near, far] = cars
  visible.g.visible = true
  stopped.lamps.speed = 0
  zebra.X = 345
  near.X = 140
  far.X = -710
  const turning = traffic.find((c) => c.feeder && c.demand > 0)
  turning.branch.entered = true
  flow.update(0.016, 120, 50, 0)
  for (const c of [visible, stopped, zebra, near, turning]) assert(!c.returnIn)
  assert.equal(far.returnIn, Infinity)
  assert(turning.branch.entered)
  turning.branch = null
  turning.returnIn = 14
  flow.update(0.51, 120, 50, 0)
  assert.equal(turning.returnIn, Infinity)
})
test('Re-entry is metered, offscreen and clear of a parked vehicle and BST', () => {
  const { flow, active, traffic, services } = setup(60)
  Object.assign(services[0], { X: -362, offset: -4.84, half: 4.18 })
  const parked = { x: -192, z: 0, half: 4.2 }
  let old = active()
  for (let i = 0; i < 240; i++) {
    flow.update(0.25, 480, 80, 0, parked)
    const now = active()
    assert(now.length - old.length <= 1)
    for (const c of now.filter((c) => !old.includes(c) && !c.feeder)) {
      assert(Math.abs(c.X - 80) > 230 && Math.abs(c.X + 192) > 20)
      for (const other of traffic)
        if (!other.returnIn && !other.branch && other !== c && Math.abs(c.offset - other.offset) < 1.6)
          assert(Math.abs(other.X - c.X) >= 24 + c.half + other.half)
    }
    old = now
  }
  assert(old.length > 20)
})
test('A frozen solar clock still admits vehicles. Fast-forward changes demand without scaling vehicle speed', () => {
  const { flow, traffic } = setup(120)
  const clock = solarClock({ getItem: () => null, setItem() {} })
  clock.set(1439, 120)
  clock.advance(31)
  flow.update(0.5, clock.minute, 0, 0)
  assert.equal(flow.value, 0)
  clock.set(990, 0)
  for (let i = 0; i < 8; i++) {
    clock.advance(0.5)
    flow.update(0.5, clock.minute, 0, 0)
  }
  assert.equal(clock.minute, 990)
  assert.equal(flow.value, 1)
  assert(traffic.slice(0, 42).every((c) => Math.abs(c.spd) === 8))
})

test('A vehicle beyond draw distance still completes both junctions before retirement', () => {
  const { traffic, flow } = setup(480)
  const car = traffic.find((c) => !c.feeder && c.demand > 0)
  for (const X of [148, 204, 255, 315, 345, 385]) {
    car.X = X
    flow.update(0.51, 120, -200, 0)
    assert(!car.returnIn)
  }
  car.X = 415
  flow.update(0.51, 120, -200, 0)
  assert.equal(car.returnIn, Infinity)
})

test('Arus turun di tengah perpindahan lajur dan kendaraan baru menghormati lajur tujuan', () => {
  const { flow, traffic } = setup(480)
  const car = traffic.find((c) => !c.feeder && c.demand > 0 && c.offset === -2.05)
  car.X = -362
  car.change = { moving: true, to: -5.35 }
  const bike = traffic.find((c) => c.offset === -5.35 && c.demand > 0)
  for (const X of [-104, -192]) {
    traffic.push({ X, offset: -5.35, half: 1 })
  }
  flow.update(0.51, 120, 500, 0)
  assert(!car.returnIn)
  assert.equal(bike.returnIn, Infinity)
  for (const c of traffic) if (c !== bike && c !== car) c.demand = undefined
  flow.update(0.51, 480, 500, 0)
  assert(!bike.returnIn)
  assert.notEqual(bike.X, -362)
  car.change = null
  flow.update(0.51, 120, 500, 0)
  assert.equal(car.returnIn, Infinity)
})

test('Kendaraan yang kembali ke armada tidak mewarisi rencana pindah lajur lama', () => {
  const { flow, traffic } = setup(480)
  const car = traffic.find((c) => c.demand > 0 && !c.feeder)
  car.pass = { lane: -2.05, front: -391, start: -412 }
  car.X = -388
  flow.update(0.51, 120, 500, 0)
  assert.equal(car.returnIn, Infinity)
  assert.equal(car.pass, null)
})
