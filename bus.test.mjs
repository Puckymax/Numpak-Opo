import test from 'node:test'
import assert from 'node:assert/strict'
import {
  curbPoints,
  nearestDoor,
  parkingRoom,
  blockedBerth,
  busService,
  busStops,
  timetable,
  stopCenter,
} from './src/bus-sim.mjs'
function simulate() {
  const bus = busService({ X: -1000 })
  const go = (seconds, input = 0, room = Infinity) => {
    for (let n = 0; n < seconds * 50; n++) bus.advance(0.02, input, room)
  }
  return { bus, go }
}
test('BST waits with doors open and only boards at the correct stop', () => {
  const { bus, go } = simulate()
  assert(bus.wait(busStops[2]))
  assert(!bus.board(busStops[2]))
  go(1.1)
  assert(!bus.board(busStops[1]))
  assert(bus.board(busStops[2]))
  assert(!bus.start(busStops[1], 'driver'))
  go(7.2)
  assert(!bus.leave())
  assert(bus.door > 0 && bus.door < 1)
  go(2)
  assert.equal(bus.door, 0)
  assert(!bus.leave())
})
test('driver controls traction, emergency brake, queue and automatic stop', () => {
  const { bus, go } = simulate()
  assert(bus.start(busStops[2], 'driver'))
  go(15)
  assert.equal(bus.speed, 0)
  go(4, 1)
  assert(bus.speed > 3)
  go(1, -2)
  assert.equal(bus.speed, 0)
  go(3, 1, 0)
  assert.equal(bus.speed, 0)
  bus.change()
  go(20)
  assert.equal(bus.current, busStops[3])
  assert.equal(bus.car.X, stopCenter(busStops[3]))
  assert(bus.leave())
})
test('passenger visits all five stops in sequence and can alight at terminal', () => {
  const { bus, go } = simulate()
  assert(!bus.start(busStops[4], 'driver'))
  assert(bus.start(busStops[0], 'passenger'))
  const seen = new Set()
  for (let i = 0; i < 400; i++) {
    if (bus.ready) seen.add(bus.current)
    go(1)
  }
  assert.deepEqual([...seen], busStops)
  assert(timetable.every((t, i) => !i || t > timetable[i - 1]))
  assert.equal(bus.progress, 1)
  assert(bus.leave())
  go(16)
  assert(bus.car.X < stopCenter(busStops[0]))
})

test('both longitudinal and transverse parking can obstruct a bus berth', () => {
  const road = [150, 20, 1, 0]
  const car = { x: 151, z: 22.8, angle: -Math.PI / 2, half: 2.4, width: 1 }
  assert(!blockedBerth(road, car))
  assert(blockedBerth(road, { ...car, angle: 0 }))
  assert(blockedBerth(road, { ...car, z: 21 }))
  assert(!blockedBerth(road, { ...car, x: 160, z: 21 }))
})

test('a stranded driver can reset to the last stop without moving the bus or opening its doors', () => {
  const { bus, go } = simulate()
  bus.start(busStops[2], 'driver')
  go(13, 1)
  go(2, 0, 0)
  assert(!bus.leave())
  const x = bus.car.X
  assert.equal(bus.returnToStop(), busStops[2])
  assert.equal(bus.car.X, x)
  assert.equal(bus.role, null)
  assert.equal(bus.door, 0)
  assert.equal(bus.returnToStop(), null)
  go(2)
  assert(bus.car.X > x)
})

test('a bus brakes for transverse parking, and clears a parallel car on either side of the avenue', () => {
  for (const dir of [-1, 1]) {
    const lane = [0, 0, 0.8, 0.6]
    const bus = { half: 4.2, spd: dir * 10, stops: [] }
    const parked = {
      x: dir * 8 - 0.6 * 2.7,
      z: dir * 6 + 0.8 * 2.7,
      angle: Math.atan2(-0.8, -0.6),
      half: 2.6,
      width: 1,
    }
    assert.equal(parkingRoom(lane, parked, bus), Infinity)
    parked.angle += Math.PI / 2
    assert.ok(Math.abs(parkingRoom(lane, parked, bus) - (10 - 4.2 - 1 - 0.6) * 0.8) < 1e-6)
    assert.equal(parkingRoom(lane, parked, { ...bus, spd: -dir * 10 }), Infinity)
  }
})

test('a passenger waiting for a safe landing holds the doors until cancellation', () => {
  const { bus, go } = simulate()
  bus.start(busStops[1], 'passenger')
  go(1.1)
  bus.advance(20, 0, Infinity, true)
  assert(bus.ready)
  go(2)
  assert(!bus.current)
})

test('BST interaction tracks both door panels along a diagonal road', () => {
  const points = curbPoints(() => [18, 24, 0.8, 0.6], busStops[0])
  for (const [i, [x, z, a, b]] of points.entries()) {
    assert.equal(nearestDoor(points, x, z), i)
    assert.equal(nearestDoor(points, x + 2.8 * b, z - 2.8 * a), -1)
  }
  const [[x, z], [u, v]] = points
  assert(Math.abs(Math.hypot(u - x, v - z) - 4.1) < 1e-8)
  assert.equal(nearestDoor(points, x - 1.9 * 0.8, z - 1.9 * 0.6), 0)
  assert.equal(nearestDoor(points, x - 2.2 * 0.8, z - 2.2 * 0.6), 1)
})
